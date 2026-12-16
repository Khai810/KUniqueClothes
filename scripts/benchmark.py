import json
import os
import subprocess
import threading
import time
import urllib.error
import urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

BASE = os.getenv("BASE_URL", "http://localhost:3000/api")


def req(method, path, body=None, token=None, headers=None, timeout=15):
    hdrs = {"Content-Type": "application/json"}
    if token:
        hdrs["Authorization"] = f"Bearer {token}"
    if headers:
        hdrs.update(headers)
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(f"{BASE}{path}", data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return resp.status, dict(resp.headers), json.loads(raw) if raw else None
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        return e.code, dict(e.headers), raw


def wait_ready():
    for _ in range(45):
        try:
            st, _, _ = req("GET", "/categories")
            if st == 200:
                return
        except Exception:
            pass
        time.sleep(2)
    raise RuntimeError("Backend did not become ready in time")


def main():
    wait_ready()
    print("=== 1. LOGIN ADMIN & SEED DATA ===")
    st, _, login_res = req("POST", "/auth/login", {"email": "admin@gmail.com", "password": "admin"})
    assert st == 200, f"Login failed: {st} {login_res}"
    token = login_res["data"]["token"]

    st, _, cat_res = req("POST", "/categories/admin", {
        "name": f"BenchCat_{int(time.time())}",
        "imageUrl": "https://example.com/cat.jpg",
        "description": "Benchmark category",
        "isDisabled": False,
    }, token=token)
    assert st in (200, 201), f"Category create failed: {st} {cat_res}"
    cat_id = cat_res["data"]["id"]

    limited_product_id = None
    for i in range(6):
        qty = 10 if i == 5 else 100
        st, _, prod_res = req("POST", "/products/admin", {
            "name": f"BenchProduct_{i}_{int(time.time())}",
            "description": "Benchmark fashion item",
            "color": ["Black"],
            "price": 100000,
            "discountPercent": 0,
            "inStock": True,
            "available": True,
            "categoryId": cat_id,
            "thumbnail": "https://example.com/thumb.jpg",
            "imageUrls": ["https://example.com/img1.jpg"],
            "sizes": [{"size": "M", "quantity": qty}],
        }, token=token)
        assert st in (200, 201), f"Product create failed: {st} {prod_res}"
        if i == 5:
            limited_product_id = prod_res["data"]["id"]
    print(f"Seeded category={cat_id}, limited_product_id={limited_product_id} (stock=10)")

    print("\n=== 2. LOAD BALANCER DISTRIBUTION CHECK (40 concurrent GET /categories) ===")
    upstreams = Counter()
    barrier = threading.Barrier(20)

    def hit_lb(idx):
        if idx < 20:
            barrier.wait(timeout=10)
        st_code, hdrs, _ = req("GET", "/categories", headers={"X-Forwarded-For": f"10.10.0.{idx + 1}"})
        up = hdrs.get("X-Upstream-Server") or hdrs.get("x-upstream-server") or "unknown"
        return st_code, up

    with ThreadPoolExecutor(max_workers=20) as ex:
        for st_code, up in ex.map(hit_lb, range(40)):
            upstreams[f"{st_code}:{up}"] += 1
    print("Upstream distribution:", dict(upstreams))

    print("\n=== 3. LANDING CACHE TEST & APACHEBENCH (ab) ===")
    st, _, land = req("GET", "/products/landing", headers={"X-Forwarded-For": "10.20.0.1"})
    print("GET /products/landing warm status:", st, "items:", len(land.get("data", [])) if isinstance(land, dict) else land)

    for label, path, n, c, xff in [
        ("ab_categories_1500_c50", "/categories", 1500, 50, "10.30.0.1"),
        ("ab_categories_1500_c100", "/categories", 1500, 100, "10.30.0.2"),
        ("ab_landing_1500_c50", "/products/landing", 1500, 50, "10.30.0.3"),
        ("ab_landing_1500_c100", "/products/landing", 1500, 100, "10.30.0.4"),
    ]:
        print(f"\n--- {label} ---")
        out = subprocess.check_output(
            ["ab", "-n", str(n), "-c", str(c), "-H", f"X-Forwarded-For: {xff}", f"{BASE}{path}"],
            stderr=subprocess.STDOUT,
            text=True,
        )
        for line in out.splitlines():
            if any(k in line for k in [
                "Complete requests:", "Failed requests:", "Non-2xx responses:",
                "Requests per second:", "Time per request:", "50%", "95%", "99%", "100%"
            ]):
                print(line.strip())

    print("\n=== 4. CONCURRENT CHECKOUT STRESS TEST (100 concurrent POST /orders, stock=10) ===")
    n_orders = 100
    order_barrier = threading.Barrier(n_orders)
    order_results = []
    order_upstreams = Counter()
    lock = threading.Lock()

    def place_order(idx):
        order_barrier.wait(timeout=15)
        t0 = time.perf_counter()
        st_code, hdrs, payload = req("POST", "/orders", {
            "name": f"LoadUser{idx}",
            "phone": f"090000{idx:04d}",
            "email": f"load{idx}@example.com",
            "address": "123 Benchmark St",
            "items": [{"productId": limited_product_id, "size": "M", "quantity": 1}],
            "totalAmount": 100000,
            "discount": 0,
            "tax": 0,
            "shippingFee": 0,
            "paymentMethod": "COD",
            "note": "Concurrent benchmark",
            "type": "ONLINE",
        }, headers={"X-Forwarded-For": f"10.40.{idx // 250}.{(idx % 250) + 1}"}, timeout=30)
        dt_ms = (time.perf_counter() - t0) * 1000
        up = hdrs.get("X-Upstream-Server") or hdrs.get("x-upstream-server") or "unknown"
        with lock:
            order_results.append((st_code, dt_ms, str(payload)[:120]))
            order_upstreams[up] += 1

    t_start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=n_orders) as ex:
        list(ex.map(place_order, range(n_orders)))
    total_s = time.perf_counter() - t_start

    status_counts = Counter(x[0] for x in order_results)
    latencies = sorted(x[1] for x in order_results)
    p50 = latencies[int(0.50 * len(latencies))]
    p95 = latencies[int(0.95 * len(latencies))]
    print(f"Total 100 concurrent orders completed in {total_s:.2f}s")
    print("Status distribution:", dict(status_counts))
    print("Order upstream distribution:", dict(order_upstreams))
    print(f"Latency min={latencies[0]:.1f}ms, p50={p50:.1f}ms, p95={p95:.1f}ms, max={latencies[-1]:.1f}ms")

    st, _, prod_after = req("GET", f"/products/{limited_product_id}", headers={"X-Forwarded-For": "10.50.0.1"})
    print("Product after 100 concurrent orders:", st, prod_after)


if __name__ == "__main__":
    main()
