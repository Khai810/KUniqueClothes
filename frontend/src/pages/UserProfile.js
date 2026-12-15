import { useState, useEffect, useCallback } from "react";
import { useParams, useHistory } from "react-router-dom";
import { useAuth } from "../components/frontStore/AuthContext";
import {
  updateUser,
  updateStaff,
  changePassword,
  getCustomerById,
  getStaffById,
} from "../api/UserApi";
import {
  getStatusBadgeClass,
  getStatusDisplayName,
} from "../components/common/OrderStatus";
import { getOrderByCustomerId } from "../api/OrderApi";
import ScrollToTopOnMount from "../template/ScrollToTopOnMount";
import ErrorToast from "../components/common/ErrorToast";

function UserProfile() {
  const { id } = useParams();
  const history = useHistory();
  const { user, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    dob: "",
  });
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [viewedUser, setViewedUser] = useState(null);

  // Placeholder for useEffect - will be moved after function definitions

  // Load thông tin user khác (cho admin)
  const loadUserInfo = useCallback(
    async (userId) => {
      try {
        // Thử fetch staff trước
        let res;
        let userData;
        let userType;

        try {
          console.log("loading staff" + id);
          res = await getStaffById(userId);
          userData = res.data.data;
          userType = "STAFF";
        } catch (staffError) {
          // Nếu không phải staff, thử customer
          try {
            console.log("loading customer");
            res = await getCustomerById(userId);
            userData = res.data.data;
            console.log("res.data.data: ", res.data.data);
            userType = "CUSTOMER";
          } catch (customerError) {
            throw new Error("Không tìm thấy người dùng");
          }
        }

        setFormData({
          fullName: userData.fullName || "",
          dob: userData.dob || "",
          email: userData.email || "",
          phone: userData.phone || "",
          role: userData.role || userType,
          position: userData.position || "", // Thêm cho staff
          store: userData.store || "", // Thêm cho staff
          joinDate: userData.joinDate || "", // Thêm cho staff
        });
        setViewedUser({ ...userData, userType });
      } catch (err) {
        console.error("Lỗi khi load user info:", err);
        setError("Không thể tải thông tin người dùng");
      }
    },
    [id]
  );

  // Load danh sách orders
  const loadUserOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const res = await getOrderByCustomerId(id);
      setOrders(res.data.data || []);
    } catch (err) {
      console.error("Lỗi khi tải orders:", err);
      setError("Không thể tải danh sách đơn hàng");
    }
    setOrdersLoading(false);
  }, [id]);

  // Kiểm tra quyền truy cập và khởi tạo form
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      history.push("/login");
      return;
    }

    // Staff có thể xem profile của bất kỳ customer nào
    const isStaff =
      user.role?.includes("ADMIN") || user.role?.includes("STAFF");
    const isOwnProfile = user.id === id;

    if (!isStaff && !isOwnProfile) {
      setError("Bạn không có quyền truy cập trang này");
      return;
    }
    loadUserInfo(id);

    // Load orders của user
    loadUserOrders();
  }, [user, id, authLoading, history, loadUserInfo, loadUserOrders]);

  // Xử lý cập nhật thông tin
  const handleUpdateProfile = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    // Determine if updating staff or customer
    const isUpdatingStaff = viewedUser?.userType === "STAFF";
    const updateAPI = isUpdatingStaff ? updateStaff : updateUser;

    // Prepare data based on user type
    let updateData = {
      fullName: formData.fullName,
      email: formData.email,
      dob: formData.dob,
    };

    if (isUpdatingStaff) {
      // Add staff-specific fields
      updateData = {
        ...updateData,
        phone: formData.phone,
        position: formData.position,
        store: formData.store,
        role: Array.isArray(formData.role) ? formData.role : [formData.role],
        joinDate: formData.joinDate,
      };
    }

    updateAPI(id, updateData)
      .then((res) => {
        if (res.data.status === "success" || res.status === 200) {
          setSuccess("Cập nhật thông tin thành công!");
          setLoading(false);
          return;
        }
      })
      .catch((err) => {
        console.error("Lỗi khi cập nhật user:", err);
        setLoading(false);
        setError(err.response?.data?.message || "Cập nhật thông tin thất bại");
      });
  };

  // Xử lý đổi mật khẩu
  const handleChangePassword = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Mật khẩu mới không khớp");
      return;
    }
    setLoading(true);
    changePassword(id, passwordData)
      .then((res) => {
        setSuccess(res.data.status);
        setPasswordData({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi đổi mật khẩu:", err);
        setLoading(false);
        setError(err.response?.data?.data?.message || "Đổi mật khẩu thất bại");
      });
  };

  // Xử lý thay đổi input
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const formatCurrency = (amount) => {
    return amount?.toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });
  };

  if (authLoading || loading)
    return <div className="text-center mt-5">Đang tải...</div>;
  if (!user)
    return (
      <div className="text-center mt-5">
        {error || "Không tìm thấy người dùng"}
      </div>
    );

  const rolesString =
    Array.isArray(formData.role) || user.roles instanceof Set
      ? Array.from(formData.role).join(", ")
      : formData.role || "Không có vai trò";

  return (
    <div className="container-fluid mt-5 py-5 px-xl-5">
      <ScrollToTopOnMount />
      {error && <ErrorToast error={error} onClose={() => setError("")} />}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row">
        {/* Cột trái - Thông tin User */}
        <div className="col-md-6">
          <h2 className="mb-4">Thông tin người dùng</h2>

          {/* Form thông tin user */}
          <form onSubmit={handleUpdateProfile} className="mb-5">
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                name="email"
                // disabled={viewedUser?.userType !== "STAFF"}
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Số điện thoại</label>
              <input
                type="text"
                className="form-control"
                name="phone"
                value={formData.phone}
                disabled={viewedUser?.userType !== "STAFF"}
                onChange={handleInputChange}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Họ và Tên</label>
              <input
                type="text"
                className="form-control"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Ngày sinh</label>
              <input
                type="date"
                className="form-control"
                name="dob"
                value={formData.dob}
                onChange={handleInputChange}
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Vai trò</label>
              {viewedUser?.userType === "STAFF" ? (
                <select
                  className="form-control"
                  name="role"
                  value={
                    Array.isArray(formData.role)
                      ? formData.role[0]
                      : formData.role
                  }
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      role: [e.target.value],
                    }));
                  }}
                >
                  <option value="STAFF">STAFF</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              ) : (
                <input
                  type="text"
                  className="form-control"
                  value={rolesString}
                  disabled
                />
              )}
            </div>
            {viewedUser?.userType === "STAFF" && (
              <>
                <div className="mb-3">
                  <label className="form-label">Chức vụ</label>
                  <input
                    type="text"
                    className="form-control"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Cửa hàng</label>
                  <input
                    type="text"
                    className="form-control"
                    name="store"
                    value={formData.store}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Ngày vào làm</label>
                  <input
                    type="date"
                    className="form-control"
                    name="joinDate"
                    value={formData.joinDate}
                    onChange={handleInputChange}
                  />
                </div>
              </>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Đang cập nhật..." : "Cập nhật thông tin"}
            </button>
          </form>

          {/* Form đổi mật khẩu */}
          <h3 className="mb-4">Đổi mật khẩu</h3>
          <form onSubmit={handleChangePassword}>
            <div className="mb-3">
              <label className="form-label">Mật khẩu cũ</label>
              <input
                type="password"
                className="form-control"
                name="oldPassword"
                value={passwordData.oldPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Mật khẩu mới</label>
              <input
                type="password"
                className="form-control"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Xác nhận mật khẩu mới</label>
              <input
                type="password"
                className="form-control"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Đang xử lý..." : "Đổi mật khẩu"}
            </button>
          </form>
        </div>

        {/* Cột phải - Danh sách Orders */}
        <div className="col-md-6">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Đơn hàng của tôi</h2>
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={loadUserOrders}
              disabled={ordersLoading}
            >
              {ordersLoading ? "Đang tải..." : "Làm mới"}
            </button>
          </div>

          {ordersLoading ? (
            <div className="text-center">Đang tải đơn hàng...</div>
          ) : orders.length === 0 ? (
            <div className="text-center text-muted">
              <p>Bạn chưa có đơn hàng nào</p>
            </div>
          ) : (
            <div
              className="orders-list"
              style={{ maxHeight: "600px", overflowY: "auto" }}
            >
              {orders.map((order) => (
                <div
                  key={order.id}
                  className={`card mb-3 ${
                    selectedOrder?.id === order.id ? "border-primary" : ""
                  }`}
                  style={{ cursor: "pointer" }}
                  onClick={() =>
                    setSelectedOrder(
                      selectedOrder?.id === order.id ? null : order
                    )
                  }
                >
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="card-title">Đơn hàng #{order.id}</h6>
                        <p className="card-text mb-1">
                          <small className="text-muted">
                            Ngày đặt: {formatDate(order.orderDate)}
                          </small>
                        </p>
                        <p className="card-text mb-1">
                          <span
                            className={`badge ${getStatusBadgeClass(
                              order.status
                            )}`}
                          >
                            {getStatusDisplayName(order.status)}
                          </span>
                        </p>
                      </div>
                      <div className="text-end">
                        <strong className="text-success">
                          {formatCurrency(order.totalAmount)}
                        </strong>
                      </div>
                    </div>

                    {/* Chi tiết đơn hàng khi được chọn */}
                    {selectedOrder?.id === order.id && (
                      <div className="mt-3 pt-3 border-top">
                        <h6>Thông tin đơn hàng:</h6>
                        <small>
                          <strong>Mã đơn hàng: </strong>
                          {order.id}
                        </small>
                        <div className="row">
                          <div className="col-6">
                            <small>
                              <strong>Người nhận:</strong> {order.name}
                            </small>
                            <br />
                            <small>
                              <strong>SĐT:</strong> {order.phone}
                            </small>
                            <br />
                            <small>
                              <strong>Email:</strong> {order.email}
                            </small>
                            <br />
                          </div>
                          <div className="col-6">
                            <small>
                              <strong>Địa chỉ:</strong> {order.address}
                            </small>
                            <br />
                            <small>
                              <strong>Thanh toán:</strong> {order.paymentMethod}
                            </small>
                            <br />
                            {order.note && (
                              <small>
                                <strong>Ghi chú:</strong> {order.note}
                              </small>
                            )}
                          </div>
                        </div>

                        {order.orderedProducts &&
                          order.orderedProducts.length > 0 && (
                            <div className="mt-3">
                              <h6>Sản phẩm đã đặt:</h6>
                              <div className="table-responsive">
                                <table className="table table-sm">
                                  <thead>
                                    <tr>
                                      <th>Tên sản phẩm</th>
                                      <th>Size</th>
                                      <th>Đơn giá</th>
                                      <th>Số lượng</th>
                                      <th>Thành tiền</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {order.orderedProducts.map(
                                      (item, index) => (
                                        <tr key={index}>
                                          <td>{item.productName}</td>
                                          <td>{item.size}</td>
                                          <td>
                                            {formatCurrency(item.unitPrice)}
                                          </td>
                                          <td>{item.quantity}</td>
                                          <td>
                                            {formatCurrency(item.totalPrice)}
                                          </td>
                                        </tr>
                                      )
                                    )}
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td>
                                      <strong>Tổng:</strong>
                                    </td>
                                    <td>
                                      <strong>
                                        {formatCurrency(order.totalAmount)}
                                      </strong>
                                    </td>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserProfile;
