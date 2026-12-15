import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";
import { getOrderStats } from "../../api/OrderApi";
import ErrorToast from "../common/ErrorToast";

const OrderStats = () => {
  const [stats, setStats] = useState([]);
  const [error, setError] = useState("");
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentMonth);

  useEffect(() => {
    const fetchOrderStats = async () => {
      try {
        const res = await getOrderStats(year, month);
        setStats(res.data.data);
      } catch (err) {
        setError(
          (err.response && "Thông số đơn hàng: " + err.response?.data.error) ||
            "Không tìm thấy thông số đơn hàng"
        );
      }
    };

    fetchOrderStats();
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

  const labels = stats.map((item) => item.period);
  const orders = stats.map((item) => item.totalOrders);
  const revenues = stats.map((item) => item.totalRevenue);

  const data = {
    labels,
    datasets: [
      {
        label: "Số đơn hàng",
        data: orders,
        backgroundColor: "rgba(54, 162, 235, 0.6)",
        yAxisID: "yOrders",
      },
      {
        label: "Doanh thu",
        data: revenues,
        backgroundColor: "rgba(255, 99, 132, 0.6)",
        yAxisID: "yRevenue",
      },
    ],
  };

  const options = {
    responsive: true,
    interaction: {
      mode: "index",
      intersect: false,
    },
    stacked: false,
    scales: {
      yOrders: {
        type: "linear",
        display: true,
        position: "left",
      },
      yRevenue: {
        type: "linear",
        display: true,
        position: "right",
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  return (
    <div className="card mb-4">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="card-title mb-0">
          Thống Kê Doanh Thu{" "}
          {month > 0 ? `Tháng ${month}/${year}` : `Năm ${year}`}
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
          <ErrorToast
            error={error}
            onClose={() => {
              setError("");
            }}
          />
        )}
        {stats.length === 0 ? (
          <p className="text-muted text-center">Không có dữ liệu thống kê</p>
        ) : (
          <Line data={data} options={options} />
        )}
      </div>
    </div>
  );
};

export default OrderStats;
