import { useState, useEffect } from "react";
import { useAppSelector } from "../hooks";
import { useHistory } from "react-router-dom";
import { createOrder } from "../api/OrderApi";
import { useAuth } from "../components/frontStore/AuthContext";
import OffPriceLabel from "../components/common/offPrice";
function CheckOut() {
  const cart = useAppSelector((state) => state.cart);
  const { user } = useAuth();
  const history = useHistory();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    note: "",
    payment: "VNPAY",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleOrder = async (e) => {
    e.preventDefault();

    // Regex kiểm tra
    const phoneRegex = /^(0|\+84)[0-9]{9,10}$/;
    const nameRegex = /^[a-zA-ZÀ-ỹ\s'-]{2,}$/u;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.address.trim()
    ) {
      setError("Vui lòng nhập đầy đủ thông tin bắt buộc.");
      return;
    }
    if (!nameRegex.test(form.fullName)) {
      setError("Tên không hợp lệ.");
      return;
    }
    if (!phoneRegex.test(form.phone)) {
      setError("Số điện thoại không hợp lệ.");
      return;
    }
    if (!emailRegex.test(form.email)) {
      setError("Email không hợp lệ.");
      return;
    }
    setError("");

    // Tạo payload
    const payload = {
      customerId: user?.id || null, // Nếu user đã đăng nhập thì gửi kèm customerId
      phone: form.phone,
      name: form.fullName,
      email: form.email,
      address: form.address,
      items: cart.map((item) => ({
        productId: item.id,
        size: item.selectedSize,
        quantity: item.quantity,
      })),
      totalAmount: total,
      paymentMethod: form.payment,
      note: form.note.trim(),
      type: "ONLINE",
      shippingFee: 0,
      tax: 0,
      discount: 0,
    };

    try {
      const orderRes = await createOrder(payload);
      const paymentRes = orderRes.data.data.payment;
      // Nếu không có paymentUrl thì chuyển hướng đến trang cảm ơn với order id
      if (paymentRes?.paymentUrl) {
        window.location.href = paymentRes.paymentUrl;
      } else {
        history.push("/thank-you", { orderId: orderRes.data.data.order.id });
      }
    } catch (err) {
      setError("Đặt hàng thất bại, vui lòng thử lại!");
      console.error(err);
    }
  };

  const total = cart.reduce(
    (sum, item) =>
      sum +
      item.price *
        (1 - (item.percentoff || item.discountPercent || 0) / 100) *
        item.quantity,
    0
  );

  // Auto-fill thông tin user khi đã đăng nhập
  useEffect(() => {
    if (user && user.fullName && user.phone && user.email) {
      setForm((prev) => ({
        ...prev,
        fullName: user.fullName || "",
        phone: user.phone || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  return (
    <div className="container mt-5">
      <div className="row g-4">
        {/* Cột trái: Thông tin nhận hàng */}
        <div className="col-lg-4 mt-5">
          <div className="card p-4">
            <h5 className="mb-3 fw-bold">Thông tin nhận hàng</h5>
            <form onSubmit={handleOrder}>
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control checkout"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Họ và Tên"
                />
              </div>
              <div className="mb-3">
                <input
                  type="tel"
                  className="form-control checkout"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="Số điện thoại"
                />
              </div>
              <div className="mb-3">
                <input
                  type="email"
                  className="form-control checkout"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="Email"
                />
              </div>
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control checkout"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  placeholder="Địa chỉ"
                />
              </div>
              <div className="mb-3">
                <textarea
                  className="form-control checkout"
                  name="note"
                  value={form.note}
                  onChange={handleChange}
                  rows={2}
                  required
                  placeholder="Ghi chú"
                />
              </div>
              {error && <div className="alert alert-danger">{error}</div>}
            </form>
          </div>
        </div>
        {/* Cột giữa: Phương thức thanh toán */}
        <div className="col-lg-4">
          <div className="card mt-4 p-4">
            <h5 className="mb-3 fw-bold">Phương thức thanh toán</h5>
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="radio"
                name="payment"
                id="vnpay"
                value="VNPAY"
                checked={form.payment === "VNPAY"}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="momo">
                Thanh toán VNPay
              </label>
            </div>
            <div className="form-check mb-2">
              <input
                className="form-check-input"
                type="radio"
                name="payment"
                id="cod"
                value="COD"
                checked={form.payment === "COD"}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="cod">
                Thanh toán khi nhận hàng (COD)
              </label>
            </div>
            {/* <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name="payment"
                id="pickup"
                value="PICKUP"
                checked={form.payment === "PICKUP"}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="pickup">
                Pick up tại cửa hàng
              </label>
            </div> */}
          </div>
        </div>
        {/* Cột phải: Đơn hàng */}
        <div className="col-lg-4">
          <div className="card mt-4 p-4">
            <h5 className="mb-3 fw-bold">Đơn hàng của bạn</h5>
            <div className="mb-2">
              <strong>Số sản phẩm:</strong> {cart.length}
            </div>
            <ul
              className="list-group mb-3"
              style={{
                maxHeight: "40vh",
                overflowY: "auto",
                minHeight: "50px",
              }}
            >
              {cart.map((item) => {
                const { offPrice } = OffPriceLabel({ product: item });
                return (
                  <li
                    key={item.id + (item.selectedSize || "")}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <div className="fw-bold">{item.name}</div>
                      {item.selectedSize && (
                        <div className="small text-muted">
                          Size: {item.selectedSize}
                        </div>
                      )}
                      {/* <p className="card-text mb-1 small">{offPrice}</p> */}
                      <div className="small text-muted">x{item.quantity}</div>
                      <div className="small text-muted">{offPrice}</div>
                      <div className="small text-muted">
                        Tổng:{" "}
                        {(
                          item.quantity *
                          item.price *
                          (1 -
                            (item.percentoff || item.discountPercent || 0) /
                              100)
                        ).toLocaleString("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        })}
                      </div>
                    </div>
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      style={{ width: 50, height: 50, objectFit: "cover" }}
                    />
                  </li>
                );
              })}
            </ul>
            <div className="d-flex justify-content-between mb-3">
              <span className="fw-bold">Tổng tiền:</span>
              <span className="fw-bold">
                {total.toLocaleString("vi-VN", {
                  style: "currency",
                  currency: "VND",
                })}
              </span>
            </div>
            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-dark flex-grow-1"
                onClick={() => history.goBack()}
              >
                Quay lại
              </button>
              <button
                className="btn btn-dark flex-grow-1"
                onClick={handleOrder}
              >
                Thanh toán
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckOut;
