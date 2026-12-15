import React, { useState, useEffect } from "react";
import { useParams, useHistory } from "react-router-dom";
import { getOrderById } from "../api/OrderApi";

const STATUS_STEPS = [
  { key: "PREPARING", label: "Đang chuẩn bị" },
  { key: "SHIPPING", label: "Đang giao hàng" },
  { key: "COMPLETED", label: "Đã giao hàng thành công" },
];

const FAILED_LABEL = "Đơn hàng đã bị huỷ";
const UNPAID_LABEL = "Đơn hàng của bạn chưa thanh toán";

const StatusBar = ({ status }) => {
  if (status === "FAILED") {
    return (
      <div className="alert alert-danger text-center my-4">{FAILED_LABEL}</div>
    );
  }
  if (status === "UNPAID") {
    return (
      <div className="alert alert-danger text-center my-4">{UNPAID_LABEL}</div>
    );
  }
  const currentStep = STATUS_STEPS.findIndex((step) => step.key === status);
  return (
    <div className="d-flex justify-content-center align-items-center my-4">
      {STATUS_STEPS.map((step, idx) => (
        <React.Fragment key={step.key}>
          <div
            className={`px-3 py-2 rounded ${
              idx <= currentStep ? "bg-success text-white" : "bg-light"
            }`}
            style={{
              minWidth: 150,
              textAlign: "center",
              fontWeight: idx <= currentStep ? "bold" : "normal",
              border: "1px solid #ccc",
            }}
          >
            {step.label}
          </div>
          {idx < STATUS_STEPS.length - 1 && (
            <div
              style={{
                width: 40,
                height: 4,
                background: idx < currentStep ? "#198754" : "#ccc",
                margin: "0 8px",
                borderRadius: 2,
              }}
            ></div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const OrderLookup = () => {
  const { orderid } = useParams();
  const history = useHistory();
  const [orderId, setOrderId] = useState(orderid || "");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  // Tự động tra cứu khi có orderid trong URL
  useEffect(() => {
    if (orderid) {
      setOrderId(orderid);
      handleLookupById(orderid);
    }
  }, [orderid]);

  const handleLookupById = async (id) => {
    setError("");
    setOrder(null);
    if (!id) return;
    try {
      const res = await getOrderById(id);
      setOrder(res.data.data);
    } catch (err) {
      setError("Không tìm thấy đơn hàng hoặc mã không hợp lệ.");
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!orderId) return;

    // Cập nhật URL với order ID
    history.push(`/order-tracking/${orderId}`);

    // Tra cứu đơn hàng
    await handleLookupById(orderId);
  };

  return (
    <div
      className="container py-5 d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      <div style={{ width: "100%", maxWidth: 900 }}>
        <h2 className="mb-4 text-center">Tra cứu đơn hàng</h2>
        <form className="mb-4 text-center" onSubmit={handleLookup}>
          <div
            className="input-group"
            style={{ maxWidth: 600, margin: "0 auto" }}
          >
            <input
              type="text"
              className="form-control"
              placeholder="Nhập mã đơn hàng..."
              value={orderId}
              onChange={(e) => {
                setOrderId(e.target.value);
                // Clear previous results when user types
                if (order || error) {
                  setOrder(null);
                  setError("");
                }
              }}
              required
            />
          </div>
          <button className="btn btn-dark mt-4" type="submit">
            Tra cứu
          </button>
        </form>
        {error && <div className="alert alert-danger text-center">{error}</div>}
        {order && (
          <div className="card shadow p-4">
            <StatusBar status={order.status} />
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="mb-0">Chi tiết đơn hàng #{order.id}</h4>
              <button
                className="btn btn-outline-primary btn-sm"
                onClick={() => {
                  const url = `${window.location.origin}/order-tracking/${order.id}`;
                  navigator.clipboard.writeText(url);
                  alert("Đã copy link tra cứu đơn hàng!");
                }}
              >
                📋 Copy Link
              </button>
            </div>
            <div className="mb-3">
              <strong>Người nhận:</strong> {order.name} <br />
              <strong>SĐT:</strong> {order.phone} <br />
              <strong>Email:</strong> {order.email} <br />
              <strong>Phí vận chuyển:</strong>{" "}
              {order.shippingFee?.toLocaleString("vi-VN")} đ <br />
              {/* <strong>Địa chỉ:</strong> {order.address} <br /> */}
              <strong>Phương thức thanh toán:</strong> {order.paymentMethod}
              <br />
              <strong>Ghi chú:</strong> {order.note} <br />
              {/* <strong>Trạng thái đơn hàng:</strong> {order.status} */}
            </div>
            <h5 className="text-center">Sản phẩm</h5>
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên</th>
                  <th>Size</th>
                  <th>Số lượng</th>
                  <th>Đơn giá</th>
                  <th>Giảm giá</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {order.orderedProducts.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.productId}</td>
                    <td>{item.productName}</td>
                    <td>{item.size}</td>
                    <td>{item.quantity}</td>
                    <td>{item.unitPrice?.toLocaleString()} VND</td>
                    <td>{item.discountPercent?.toLocaleString()} %</td>
                    <td>{item.totalPrice?.toLocaleString()} VND</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 text-center">
              <strong>Tổng tiền:</strong> {order.totalAmount?.toLocaleString()}{" "}
              VND
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderLookup;
