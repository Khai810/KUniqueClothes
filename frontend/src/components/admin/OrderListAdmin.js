import React, { useEffect, useState } from "react";
import { getAllOrder, updateOrderStatus } from "../../api/OrderApi";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import OrderStats from "./OrderStats";
import ProductStats from "./ProductStats";
import OrderStatusChart from "./OrderStatus";
import OrderStatusBadge, { getStatusDisplayName } from "../common/OrderStatus";
import ErrorToast from "../common/ErrorToast";
const OrderListAdmin = ({ setSelectedOrderId }) => {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const status = ["PREPARING", "SHIPPING", "COMPLETED", "UNPAID", "CANCELLED"];

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      // Refresh danh sách sau khi cập nhật
      const res = await getAllOrder(page, size, search, statusFilter);
      setOrders(res.data.data.content);
      setTotalPages(res.data.data.totalPages);
    } catch (err) {
      console.error("Lỗi khi cập nhật trạng thái:", err);
      setError(
        (err.response && "Cập nhật trạng thái: " + err.response?.data.error) ||
          "Không thể cập nhật trạng thái đơn hàng"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  useEffect(() => {
    getAllOrder(page, size, search, statusFilter)
      .then((res) => {
        setOrders(res.data.data.content);
        setTotalPages(res.data.data.totalPages);
      })
      .catch((err) => {
        console.error("Lỗi khi lấy đơn hàng:", err);
        setError(
          (err.response && "Đơn hàng: " + err.response?.data.error) ||
            "Không tìm thấy đơn hàng"
        );
      });
  }, [page, size, search, statusFilter]);

  // Status functions are now imported from common/OrderStatus

  return (
    <div className="container-fluid">
      <ScrollToTopOnMount />
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}

      <div className="row">
        <div className="row">
          <div className="col-6">
            <OrderStats />
          </div>
          <div className="col-6">
            <ProductStats />
          </div>
        </div>
        <div className="row">
          <div className="col-4">
            <h2>Danh sách đơn hàng</h2>
          </div>
          <div className="col-8 d-flex align-items-end justify-content-end gap-3">
            <input
              className="form-control mb-3"
              placeholder="Tìm kiếm theo số điện thoại..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
            <select
              className="form-select mb-3"
              style={{ maxWidth: 180 }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">Tất cả trạng thái</option>
              {status.map((cat) => (
                <option key={cat} value={cat}>
                  {getStatusDisplayName(cat)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="row">
          <div className="col-4">
            <OrderStatusChart setStatusFilter={setStatusFilter} />
          </div>
          <div className="col-8">
            <table className="table table-striped text-center">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Người nhận</th>
                  <th>SĐT</th>
                  <th>Email</th>
                  <th>Phương thức</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="table-row-hover">
                    <td
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      {new Date(order.orderDate).toLocaleString()}
                    </td>
                    <td
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      {order.name}
                    </td>
                    <td
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      {order.phone}
                    </td>
                    <td
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      {order.email}
                    </td>
                    <td
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      {order.paymentMethod}
                    </td>
                    <td
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedOrderId(order.id)}
                    >
                      {order.totalAmount?.toLocaleString()} VND
                    </td>
                    <td>
                      <div className="dropdown">
                        <button
                          className="btn btn-sm btn-outline-secondary dropdown-toggle"
                          type="button"
                          data-bs-toggle="dropdown"
                          aria-expanded="false"
                          disabled={updatingOrderId === order.id}
                        >
                          {updatingOrderId === order.id ? (
                            <span
                              className="spinner-border spinner-border-sm"
                              role="status"
                            ></span>
                          ) : (
                            "⋯"
                          )}
                        </button>
                        <ul className="dropdown-menu">
                          <li>
                            <h6 className="dropdown-header">
                              Cập nhật trạng thái
                            </h6>
                          </li>
                          {status
                            .filter((s) => s !== order.status) // Loại bỏ trạng thái hiện tại
                            .map((statusOption) => (
                              <li key={statusOption}>
                                <button
                                  className="dropdown-item"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateStatus(order.id, statusOption);
                                  }}
                                >
                                  {statusOption}
                                </button>
                              </li>
                            ))}
                          <li>
                            <hr className="dropdown-divider" />
                          </li>
                          <li>
                            <button
                              className="dropdown-item text-primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOrderId(order.id);
                              }}
                            >
                              📋 Xem chi tiết
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
              <button
                className="btn btn-outline-dark"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                Trang trước
              </button>
              <span>
                Trang {page + 1} / {totalPages}
              </span>
              <button
                className="btn btn-outline-dark"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Trang sau
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderListAdmin;
