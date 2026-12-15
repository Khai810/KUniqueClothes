import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";
import ErrorToast from "../common/ErrorToast";

const SaleChart = ({ stats, year, month, setYear, setMonth }) => {
  const [error, setError] = useState("");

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
    <div className="card mb-3">
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}
      <div className="row mb-3 col-12">
        <div className="col-1"></div>
        <div className="col-5">
          <strong>Năm</strong>
          <div className="col-12">
            <select
              className="form-control"
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
            >
              {[2023, 2024, 2025].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="col-6">
          <strong>Tháng</strong>
          <div className="col-12">
            <select
              className="form-control"
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
            >
              <option value={0}>Cả năm (12 tháng)</option>
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>
                  Tháng {i + 1}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <Line data={data} options={options} />
    </div>
  );
};

export default SaleChart;
