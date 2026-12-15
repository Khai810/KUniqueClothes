import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React from "react";
import { useEffect, useState } from "react";
import { useLocation, useHistory } from "react-router-dom";
import { getOrderById } from "../api/OrderApi";
import { clearCart } from "../slice";
import { useDispatch } from "react-redux";
function ThankYou() {
  const location = useLocation();
  const orderId = location.state?.orderId;
  console.log("orderId: ", orderId);
  const [order, setOrder] = useState(null);
  const history = useHistory();
  const dispatch = useDispatch();

  useEffect(() => {
    if (orderId) {
      getOrderById(orderId)
        .then((res) => {
          setOrder(res.data.data);
          dispatch(clearCart());
        })
        .catch(() => {
          // fallback hoặc thông báo lỗi
        });
    }
  }, [orderId, dispatch]);

  if (!order) return <div className="container mt-5">Đang tải đơn hàng...</div>;
  return (
    <div className="container mt-5">
      <div className="row mt-3 g-4 align-content-center">
        <div className="col-lg-3"></div>
        <div className="col-lg-6">
          <FontAwesomeIcon
            icon={"circle-check"}
            size="8x"
            color="green"
            beat="1"
            className="col-12 mx-auto mb-4"
          />
          <div className="col-12 text-center fw-bold fs-2 mb-3">
            Đơn hàng đã được đặt thành công !!!
          </div>
          <div className="col-12 text-center fw-bold fs-4">
            Đơn hàng sẽ được gửi đi sớm nhất có thể
          </div>
          <div className="col-12 text-center fs-6 mb-3">
            Bạn có thể dùng mã đơn hàng để tra cứu đơn hàng
          </div>
          <div className="card p-4 shadow">
            <h5 className="mb-3 fw-bold">Chi tiết đơn hàng</h5>
            <div className="mb-2">
              <strong>Mã Đơn Hàng:</strong> {order.id}
            </div>
            <div className="mb-2">
              <strong>Khách hàng:</strong> {order.name}
            </div>
            <div className="mb-2">
              <strong>Địa chỉ:</strong> {order.address}
            </div>
            <div className="mb-2">
              <strong>Số điện thoại:</strong> {order.phone}
            </div>
            <div className="mb-2">
              <strong>Email:</strong> {order.email}
            </div>
            <div className="mb-2">
              <strong>Phí vận chuyển:</strong>
              {order.shippingFee?.toLocaleString("vi-VN")}
            </div>
            <div className="mb-2">
              <strong>Ghi chú:</strong> {order.note}
            </div>
            {order.status === "PAID" ? (
              <>
                <div className="mb-4">
                  <strong>Trạng thái:</strong> Đã Thanh Toán
                </div>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <strong>Trạng thái:</strong> {order.status}
                </div>
              </>
            )}

            <ul
              className="list-group mb-3"
              style={{
                maxHeight: "30vh",
                overflowY: "auto",
                minHeight: "50px",
              }}
            >
              {order.orderedProducts?.map((item, idx) => {
                return (
                  <li
                    key={idx}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <div className="fw-bold">{item.productName}</div>
                      {item.size && (
                        <div className="small text-muted">
                          Size: {item.size}
                        </div>
                      )}
                      <div className="small text-muted">
                        x{item.quantity} -{" "}
                        {item.unitPrice
                          ? (
                              item.unitPrice *
                              (1 - (item.discountPercent || 0) / 100)
                            ).toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })
                          : ""}
                      </div>
                    </div>
                    {/* {item.imageUrl && (
                    <img
                      src={item.}
                      alt={item.productName}
                      style={{ width: 50, height: 50, objectFit: "cover" }}
                    />
                  )} */}
                  </li>
                );
              })}
            </ul>
            <div className="d-flex justify-content-between mb-3">
              <span className="fw-bold">Tổng tiền:</span>
              <span className="fw-bold text-success">
                {order.totalAmount
                  ? order.totalAmount.toLocaleString("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    })
                  : ""}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="row mt-5 mb-5">
        <div className="col-3"></div>
        <div className="col-6 text-center">
          <button className="btn btn-primary" onClick={() => history.push("/")}>
            Quay Về Trang Chủ
          </button>
        </div>
      </div>
    </div>
  );
}

export default ThankYou;
