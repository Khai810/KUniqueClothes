import React, { useEffect, useState } from "react";
import { getAllStaff } from "../../api/UserApi";
import { useHistory } from "react-router-dom";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";

const StaffListAdmin = () => {
  const history = useHistory();
  const [error, setError] = useState("");

  // Staff pagination
  const [staff, setStaff] = useState([]);
  const [staffPage, setStaffPage] = useState(0);
  const [staffSize] = useState(10);
  const [staffTotalPages, setStaffTotalPages] = useState(1);
  const [staffSearch, setStaffSearch] = useState("");

  useEffect(() => {
    setError("");
    getAllStaff(staffPage, staffSize, staffSearch)
      .then((res) => {
        setStaff(res.data.data.content);
        setStaffTotalPages(res.data.data.totalPages);
      })
      .catch((err) => {
        console.error("Lỗi khi lấy danh sách staff:", err);
        setError(
          (err.response && "Staff: " + err.response?.data.error) ||
            "Không tìm thấy staff"
        );
      });
  }, [staffPage, staffSize, staffSearch]);

  const handleViewStaffProfile = (staffId) => {
    history.push(`/profile/${staffId}`);
  };

  const formatDate = (dateString) => {
    return dateString
      ? new Date(dateString).toLocaleDateString("vi-VN")
      : "N/A";
  };

  const formatRoles = (roles) => {
    if (Array.isArray(roles)) {
      return roles.join(", ");
    }
    if (typeof roles === "string") {
      return roles;
    }
    return "N/A";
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

      <h2>Danh sách nhân viên</h2>
      <div className="row mb-3">
        <div className="col-8"></div>
        <div className="col-4">
          <input
            className="form-control"
            placeholder="Tìm kiếm theo tên hoặc số điện thoại..."
            value={staffSearch}
            onChange={(e) => {
              setStaffSearch(e.target.value);
              setStaffPage(0);
            }}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>SĐT</th>
              <th>Email</th>
              <th>Chức vụ</th>
              <th>Cửa hàng</th>
              <th>Ngày vào làm</th>
              <th>Ngày sinh</th>
              <th>Role</th>
              <th>Ngày tạo</th>
              <th>Cập nhật lần cuối</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td>{s.fullName}</td>
                <td>{s.phone}</td>
                <td>{s.email}</td>
                <td>{s.position || "N/A"}</td>
                <td>{s.store || "N/A"}</td>
                <td>{formatDate(s.joinDate)}</td>
                <td>{formatDate(s.dob)}</td>
                <td>
                  <span className="badge bg-primary">
                    {formatRoles(s.role)}
                  </span>
                </td>
                <td>{formatDate(s.createdAt)}</td>
                <td>{formatDate(s.updatedAt)}</td>
                <td>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleViewStaffProfile(s.id)}
                    title="Xem profile"
                  >
                    👤 Profile
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {staff.length === 0 && !error && (
        <div className="text-center text-muted mt-4">
          <p>Không tìm thấy nhân viên nào</p>
        </div>
      )}

      <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
        <button
          className="btn btn-outline-dark"
          disabled={staffPage === 0}
          onClick={() => setStaffPage(staffPage - 1)}
        >
          Trang trước
        </button>
        <span>
          Trang {staffPage + 1} / {staffTotalPages}
        </span>
        <button
          className="btn btn-outline-dark"
          disabled={staffPage + 1 >= staffTotalPages}
          onClick={() => setStaffPage(staffPage + 1)}
        >
          Trang sau
        </button>
      </div>
    </div>
  );
};

export default StaffListAdmin;
