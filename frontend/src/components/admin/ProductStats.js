import React, { useState, useEffect } from "react";
import { getProductStats } from "../../api/ProductApi";

const ProductStats = () => {
  const [productStats, setProductStats] = useState([]);
  const [error, setError] = useState("");
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentMonth);

  useEffect(() => {
    const fetchProductStats = async () => {
      try {
        const res = await getProductStats(year, month);
        setProductStats(res.data.data || []);
      } catch (err) {
        console.error("Lỗi khi lấy thống kê sản phẩm:", err);
        setError(
          (err.response && "Thống kê sản phẩm: " + err.response?.data.error) ||
            "Không thể tải thống kê sản phẩm"
        );
      }
    };

    fetchProductStats();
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

  return (
    <div className="card mb-4">
      <div className="card-header d-flex justify-content-between align-items-center">
        <h5 className="card-title mb-0">
          Top 5 Sản Phẩm Bán Chạy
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
          <div className="alert alert-warning" role="alert">
            {error}
          </div>
        )}
        {productStats.length === 0 ? (
          <p className="text-muted text-center">Không có dữ liệu sản phẩm</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Tên sản phẩm</th>
                  <th scope="col">Số lượng bán</th>
                  <th scope="col">Doanh thu</th>
                </tr>
              </thead>
              <tbody>
                {productStats.slice(0, 5).map((product, index) => (
                  <tr
                    className="table-row-hover"
                    key={product.id}
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      window.location.href = `/admin/products/${product.id}`;
                    }}
                  >
                    <td>
                      <span
                        className={`badge ${
                          index === 0
                            ? "bg-warning"
                            : index === 1
                            ? "bg-secondary"
                            : index === 2
                            ? "bg-warning text-dark"
                            : "bg-light text-dark"
                        }`}
                      >
                        {index + 1}
                      </span>
                    </td>
                    <td>
                      <strong>{product.name}</strong>
                    </td>
                    <td>
                      <span className="badge bg-info">
                        {product.totalUnitsSold} sản phẩm
                      </span>
                    </td>
                    <td>
                      <span className="text-success fw-bold">
                        {product.totalRevenue?.toLocaleString()} VND
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductStats;
