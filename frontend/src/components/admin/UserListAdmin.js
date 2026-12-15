import React, { useEffect, useState } from "react";
import { getAllCustomerHavingAccount } from "../../api/UserApi";
import { getOrderByCustomerId } from "../../api/OrderApi";
import { useHistory } from "react-router-dom"; // Thêm import
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";
import {
  getStatusBadgeClass,
  getStatusDisplayName,
} from "../common/OrderStatus";

const UserListAdmin = ({ setSelectedOrderId, setActiveTab }) => {
  const history = useHistory(); // Thêm hook
  const [error, setError] = useState("");
  // User pagination
  const [users, setUsers] = useState([]);
  const [userPage, setUserPage] = useState(0);
  const [userSize] = useState(10);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [userSearch, setUserSearch] = useState("");

  // Order details
  const [userOrders, setUserOrders] = useState({});

  useEffect(() => {
    setError("");
    getAllCustomerHavingAccount(userPage, userSize, userSearch)
      .then((res) => {
        setUsers(res.data.data.content);
        setUserTotalPages(res.data.data.totalPages);
      })
      .catch((err) => {
        console.error("Lỗi khi lấy người dùng:", err);
        setError(
          (err.response && "Người dùng: " + err.response?.data.error) ||
            "Không tìm thấy người dùng"
        );
      });
  }, [userPage, userSize, userSearch]);

  const handleShowUserOrders = async (userId) => {
    if (userOrders[userId]) {
      setUserOrders((prev) => ({ ...prev, [userId]: null }));
      return;
    }
    const res = await getOrderByCustomerId(userId).catch((err) => {
      console.error("Lỗi khi lấy đơn hàng:", err);
      setError(
        "Đơn hàng: " + userId + err.response?.data.error ||
          "Không tìm thấy đơn hàng"
      );
    });
    setUserOrders((prev) => ({ ...prev, [userId]: res.data.data }));
  };

  const handleOrderDetail = (orderId) => {
    setSelectedOrderId(orderId);
    setActiveTab("orders", orderId);
  };

  // Thêm hàm chuyển hướng đến UserProfile
  const handleViewUserProfile = (userId) => {
    history.push(`/profile/${userId}`);
  };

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
      <h2>Danh sách người dùng đăng nhập</h2>
      <div className="row">
        <div className="col-8"></div>
        <div className="col-4">
          <input
            className="form-control mb-3"
            placeholder="Tìm kiếm theo số điện thoại hoặc tên khách hàng..."
            value={userSearch}
            onChange={(e) => {
              setUserSearch(e.target.value);
              setUserPage(0);
            }}
          />
        </div>
      </div>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Email</th>
            <th>SĐT</th>
            <th>Họ tên</th>
            <th>Role</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <React.Fragment key={u.id}>
              <tr>
                <td>{u.email}</td>
                <td>{u.phone}</td>
                <td>{u.fullName}</td>
                <td>{u.role}</td>
                <td>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleViewUserProfile(u.id)}
                      title="Xem profile"
                    >
                      👤 Profile
                    </button>
                    <button
                      className="btn btn-sm btn-info"
                      onClick={() => handleShowUserOrders(u.id)}
                      title="Xem đơn hàng"
                    >
                      {userOrders[u.id] ? "Ẩn" : "📦 Đơn hàng"}
                    </button>
                  </div>
                </td>
              </tr>
              {userOrders[u.id] && (
                <tr>
                  <td colSpan={6}>
                    <div className="border rounded p-3 bg-light">
                      <strong>Đơn hàng đã đặt:</strong>
                      <div>
                        {userOrders[u.id].length === 0 && (
                          <div className="text-muted">Không có đơn hàng</div>
                        )}
                        {userOrders[u.id].map((order) => (
                          <div
                            key={order.id}
                            className="mb-2 p-2 border-bottom d-flex justify-content-between align-items-center"
                            style={{ cursor: "pointer" }}
                            onClick={() => handleOrderDetail(order.id)}
                          >
                            <span>
                              <b>ID:</b> {order.id} | <b>Ngày đặt:</b>{" "}
                              {order.orderDate} | <b>Tổng tiền:</b>{" "}
                              {order.totalAmount?.toLocaleString()} VND |{" "}
                              <b>Trạng thái:</b>{" "}
                              <span
                                className={`badge ${getStatusBadgeClass(
                                  order.status
                                )}`}
                              >
                                {getStatusDisplayName(order.status)}
                              </span>
                            </span>
                            <span className="text-primary">Chi tiết →</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
        <button
          className="btn btn-outline-dark"
          disabled={userPage === 0}
          onClick={() => setUserPage(userPage - 1)}
        >
          Trang trước
        </button>
        <span>
          Trang {userPage + 1} / {userTotalPages}
        </span>
        <button
          className="btn btn-outline-dark"
          disabled={userPage + 1 >= userTotalPages}
          onClick={() => setUserPage(userPage + 1)}
        >
          Trang sau
        </button>
      </div>
    </div>
  );
};

export default UserListAdmin;
