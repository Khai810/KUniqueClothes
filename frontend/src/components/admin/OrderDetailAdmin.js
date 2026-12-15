import React, { useEffect, useState } from "react";
import { getOrderById } from "../../api/OrderApi";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";

const OrderDetailAdmin = ({ orderId, setSelectedOrderId }) => {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrderById(orderId)
      .then((res) => {
        setOrder(res.data.data);
        console.log("res.data.data: ", res.data.data);
      })
      .catch((err) => {
        console.error("Lỗi khi lấy đơn hàng:", err);
        setError(
          (err.response && "Đơn hàng: " + err.response?.data.error) ||
            "Không tìm thấy đơn hàng"
        );
      });
  }, [orderId]);

  if (!order) return <p>Đang tải đơn hàng...</p>;

  return (
    <div className="container">
      <ScrollToTopOnMount />
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}
      <button
        className="btn btn-secondary mb-3"
        onClick={() => setSelectedOrderId(null)}
      >
        ← Quay lại danh sách đơn hàng
      </button>
      <h2>Chi tiết đơn hàng #{order.id}</h2>

      <div className="mb-3">
        <strong>Người nhận:</strong> {order.name} <br />
        <strong>SĐT:</strong> {order.phone} <br />
        <strong>Email:</strong> {order.email} <br />
        <strong>Địa chỉ:</strong> {order.address} <br />
        <div>
          {order.shippingFee ? (
            <>
              <strong>Phí vận chuyển:</strong>
              {order.shippingFee.toLocaleString()} đ
            </>
          ) : (
            <></>
          )}
        </div>
        <strong>Phương thức thanh toán:</strong> {order.paymentMethod} <br />
        <strong>Ghi chú:</strong> {order.note} <br />
        <strong>Trạng thái đơn hàng</strong> {order.status} <br />
      </div>
      <h5>Sản phẩm</h5>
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
          <tr className="fw-bold">
            <td colSpan={3} className="text-end">
              Tổng số lượng:
            </td>
            <td>{order.totalQuantity}</td>
            <td colSpan={2} className="text-end">
              Tổng tiền:
            </td>
            <td>{order.totalAmount?.toLocaleString()} VND</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default OrderDetailAdmin;
