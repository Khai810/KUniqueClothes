import React, { useState, useEffect } from "react";
import { getOrderStatusStats } from "../../api/OrderApi";
import {
  getStatusBadgeClass,
  getStatusDisplayName,
} from "../common/OrderStatus";

const OrderStatus = ({ setStatusFilter }) => {
  const [orderStatusStats, setOrderStatusStats] = useState([]);
  const [error, setError] = useState("");
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentMonth);

  useEffect(() => {
    const fetchOrderStatusStats = async () => {
      try {
        const res = await getOrderStatusStats(year, month);
        setOrderStatusStats(res.data.data || []);
      } catch (err) {
        console.error("Lỗi khi lấy thống kê trạng thái đơn hàng:", err);
        setError(
          (err.response &&
            "Thống kê trạng thái: " + err.response?.data.error) ||
            "Không thể tải thống kê trạng thái đơn hàng"
        );
      }
    };

    fetchOrderStatusStats();
  }, [year, month]);

  const generateYearOptions = () => {
    const years = [];
    for (let i = currentYear; i >= currentYear - 5; i--) {
      years.push(i);
    }
    return years;
  };

  const generateMonthOptions = () => {
    return [
      { value: 0, label: "Cả năm" },
      { value: 1, label: "Tháng 1" },
      { value: 2, label: "Tháng 2" },
      { value: 3, label: "Tháng 3" },
      { value: 4, label: "Tháng 4" },
      { value: 5, label: "Tháng 5" },
      { value: 6, label: "Tháng 6" },
      { value: 7, label: "Tháng 7" },
      { value: 8, label: "Tháng 8" },
      { value: 9, label: "Tháng 9" },
      { value: 10, label: "Tháng 10" },
      { value: 11, label: "Tháng 11" },
      { value: 12, label: "Tháng 12" },
    ];
  };

  // Status functions are now imported from common/OrderStatus

  return (
    <div className="card mb-4 mt-3">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="card-title mb-0">
          Thống Kê Trạng Thái Đơn Hàng
          {month > 0 ? ` Tháng ${month}/${year}` : ` Năm ${year}`}
        </h5>
        <div className="d-flex gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: "120px" }}
            value={month}
            onChange={(e) => setMonth(parseInt(e.target.value))}
          >
            {generateMonthOptions().map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select
            className="form-select form-select-sm"
            style={{ width: "100px" }}
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
          >
            {generateYearOptions().map((yearOption) => (
              <option key={yearOption} value={yearOption}>
                {yearOption}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="card-body">
        {error && (
          <div className="alert alert-warning" role="alert">
            {error}
          </div>
        )}
        {orderStatusStats.length === 0 ? (
          <p className="text-muted text-center">
            Không có dữ liệu trạng thái đơn hàng
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Số lượng đơn hàng</th>
                  <th scope="col">Tỷ lệ</th>
                </tr>
              </thead>
              <tbody>
                {orderStatusStats.map((statusData, index) => {
                  const totalOrders = orderStatusStats.reduce(
                    (sum, item) => sum + item.count,
                    0
                  );
                  const percentage =
                    totalOrders > 0
                      ? ((statusData.count / totalOrders) * 100).toFixed(1)
                      : 0;

                  return (
                    <tr
                      key={statusData.status || index}
                      className="table-row-hover"
                      style={{ cursor: "pointer" }}
                      onClick={() => setStatusFilter(statusData.status)}
                    >
                      <td>
                        <span
                          className={`badge ${getStatusBadgeClass(
                            statusData.status
                          )}`}
                        >
                          {getStatusDisplayName(statusData.status)}
                        </span>
                      </td>
                      <td>
                        <span className="fw-bold">
                          {statusData.count} đơn hàng
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div
                            className="progress me-2"
                            style={{ width: "100px", height: "8px" }}
                          >
                            <div
                              className={`progress-bar ${getStatusBadgeClass(
                                statusData.status
                              )}`}
                              role="progressbar"
                              style={{ width: `${percentage}%` }}
                              aria-valuenow={percentage}
                              aria-valuemin="0"
                              aria-valuemax="100"
                            ></div>
                          </div>
                          <span className="text-muted small">
                            {percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;
