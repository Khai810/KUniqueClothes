# Load Balancing & Concurrency Benchmarks

## 1. Test Environment

All benchmarks were executed against the live containerized stack via `docker compose up -d --build`:

- **Load Balancer:** Nginx (`nginx:alpine`) configured with `least_conn` upstream balancing, `keepalive 32`, and passive health checks (`max_fails=3 fail_timeout=10s`).
- **Application Replicas:** 2 Spring Boot 3.5 (Java 17) containers (`backend-1`, `backend-2`) with `server.forward-headers-strategy: native` so `RateLimiterFilter` tracks real client IPs behind Nginx.
- **Data Stores:** MySQL 8.4 (`mysql`) and Redis 7 (`redis`).
- **Reproducible Script:** [scripts/benchmark.py](../scripts/benchmark.py)

---

## 2. Read Throughput & Redis Cache Benchmarks (`ab`)

Tested after warming Redis caches (`@Cacheable("landingProducts")` and `@Cacheable("category:all")` with 5-minute TTL):

| Endpoint | Requests / Concurrency | Failed Requests | Throughput (req/s) | Mean Latency | P50 Latency | P95 Latency |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /api/products/landing` | 1,500 / 50 | 0 | **1,653.00 req/s** | 30.25 ms | 27 ms | 58 ms |
| `GET /api/products/landing` | 1,500 / 100 | 0 | **2,807.61 req/s** | 35.62 ms | 31 ms | 64 ms |
| `GET /api/categories` | 1,500 / 50 | 0 | **1,121.65 req/s** | 44.58 ms | 40 ms | 83 ms |
| `GET /api/categories` | 1,500 / 100 | 0 | **1,552.39 req/s** | 64.42 ms | 55 ms | 135 ms |

*Note: Requests used distinct `X-Forwarded-For` values per batch so tests remained within the 2,000 requests/60s per-IP Redis rate limit.*

---

## 3. Concurrent Checkout Stress Test (`POST /api/orders`)

Simulated **100 concurrent checkout threads** (`threading.Barrier(100)`) attempting to purchase 1 unit each of a single product size with **initial stock = 10** across the 2 load-balanced Spring Boot replicas:

- **Load Balancer Distribution:** Exactly **50 requests** routed to `backend-1` and **50 requests** routed to `backend-2` (verified via `X-Upstream-Server` response headers).
- **Order Outcomes:** **10 orders succeeded (`HTTP 201`)**, **90 requests rejected (`HTTP 400`)** once stock was exhausted.
- **Final Inventory:** **`0` units remaining** (**0 overselling** across concurrent multi-instance JVM transactions).
- **Completion Time:** **0.77s** total wall time for all 100 concurrent requests (P50: `560.5 ms`, P95: `743.8 ms`, max: `753.3 ms`).

---

## 4. Multi-Replica Engineering Fix Discovered During Testing

Running `backend-1` and `backend-2` simultaneously against a fresh database revealed a startup race condition in `ApplicationInitConfig` (both containers concurrently seeding `admin@gmail.com`). This was resolved by adding `@Column(unique = true)` to `Account.email` and handling `DataIntegrityViolationException` in `ApplicationInitConfig` for idempotent multi-instance startup.
