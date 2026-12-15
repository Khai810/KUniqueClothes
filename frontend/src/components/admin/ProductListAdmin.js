// src/components/admin/ProductListAdmin.js
import React, { useEffect, useState } from "react";
import { getAllProducts } from "../../api/ProductApi";
import { getAllCategoriesAdmin, getAllCategories } from "../../api/CategoryApi";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";
const ProductListAdmin = ({
  setSelectedProductId,
  setSelectedCategoryId,
  setActiveTab,
  defaultTab = "products",
}) => {
  const [activeTab, setActiveTabState] = useState(defaultTab); // Tab hiện tại

  // Update active tab when defaultTab prop changes
  useEffect(() => {
    setActiveTabState(defaultTab);
  }, [defaultTab]);
  const [products, setProducts] = useState([]);
  const [categoriesForFilter, setCategoriesForFilter] = useState([]); // For dropdown filter
  const [categories, setCategories] = useState([]); // For categories tab
  const [page, setPage] = useState(0);
  const [size] = useState(8);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [availableFilter, setAvailableFilter] = useState("");
  const [error, setError] = useState("");

  // Category-specific states
  const [categoryPage, setCategoryPage] = useState(0);
  const [categorySize] = useState(10);
  const [categoryTotalPages, setCategoryTotalPages] = useState(1);
  const [categorySearch, setCategorySearch] = useState("");

  // Load categories for filter dropdown
  useEffect(() => {
    setError("");
    getAllCategories()
      .then((res) => {
        // getAllCategories returns a simple list
        setCategoriesForFilter(res.data.data);
        console.log("Categories for filter: ", res.data.data);
      })
      .catch((err) => {
        setError(
          (err.response && "Danh mục: " + err.response?.data.error) ||
            "Không tìm thấy danh mục"
        );
      });
  }, []);

  // Load categories for category list tab
  useEffect(() => {
    if (activeTab === "categories") {
      setError("");
      getAllCategoriesAdmin(categoryPage, categorySize, categorySearch)
        .then((res) => {
          // getAllCategoriesAdmin returns paginated response
          const pageData = res.data.data;
          setCategories(pageData.content || []);
          setCategoryTotalPages(pageData.totalPages || 1);
          console.log("Categories admin response: ", pageData);
        })
        .catch((err) => {
          console.error("Lỗi khi lấy danh mục:", err);
          setError(
            (err.response && "Danh mục: " + err.response?.data.error) ||
              "Không tìm thấy danh mục"
          );
        });
    }
  }, [activeTab, categoryPage, categorySize, categorySearch]);

  useEffect(() => {
    setError("");
    getAllProducts(page, size, search, categoryFilter, availableFilter)
      .then((res) => {
        setProducts(res.data.data.content);
        console.log("res.data.data.content: ", res.data.data.content);
        setTotalPages(res.data.data.totalPages);
      })
      .catch((err) => {
        setError(
          (err.response && "Sản phẩm: " + err.response?.data.error) ||
            "Không tìm thấy sản phẩm"
        );
      });
  }, [page, size, search, categoryFilter, availableFilter]);

  // useEffect(() => {
  //   window.scrollTo({ top: 0, behavior: "smooth" });
  // }, [page]);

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

      {/* Tab Navigation */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <ul className="nav nav-tabs">
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "products" ? "active" : ""
                }`}
                onClick={() => setActiveTabState("products")}
              >
                📦 Sản phẩm
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "categories" ? "active" : ""
                }`}
                onClick={() => setActiveTabState("categories")}
              >
                📂 Danh mục
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Products Tab Content */}
      {activeTab === "products" && (
        <>
          <h2>Danh sách sản phẩm</h2>
          <div className="row mb-2">
            <div className="col-2 mt-2 mb-2">
              <button
                className="btn btn-success mt-3"
                onClick={() => setActiveTab("create")}
              >
                ➕ Tạo sản phẩm mới
              </button>
            </div>
            <div className="col-12 d-flex align-items-end justify-content-end gap-3">
              <input
                className="form-control mb-3"
                style={{ maxWidth: 400 }}
                placeholder="Tìm kiếm theo tên sản phẩm..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
              />
              <select
                className="form-select mb-3"
                style={{ maxWidth: 300 }}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">Tất cả danh mục</option>
                {categoriesForFilter.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <select
                className="form-select mb-3"
                style={{ maxWidth: 250 }}
                value={availableFilter}
                onChange={(e) => {
                  setAvailableFilter(e.target.value);
                  setPage(0);
                }}
              >
                <option value="">Hiển thị & Ẩn</option>
                <option value="true">Hiển thị</option>
                <option value="false">Ẩn</option>
              </select>
            </div>
          </div>
          <div className="col-12 mb-2 text-center">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ảnh</th>
                  <th>Tên</th>
                  <th>Giá</th>
                  <th>Danh Mục</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr
                    key={p.id}
                    className="table-row-hover"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSelectedProductId(p.id);
                    }}
                  >
                    <td>{p.id}</td>
                    <td>
                      <img
                        className="card-img-top bg-dark cover shadow-sm"
                        src={p.thumbnail}
                        alt={p.name}
                        style={{ maxWidth: "6rem", maxHeight: "6rem" }}
                      />
                    </td>
                    <td>{p.name}</td>
                    <td>{p.price.toLocaleString()} VND</td>
                    <td>
                      {categoriesForFilter.find(
                        (cat) => cat.id === p.categoryId
                      )?.name || p.categoryId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
            <button
              className="btn btn-outline-dark"
              disabled={page === 0}
              onClick={() => {
                setPage(page - 1);
              }}
            >
              Trang trước
            </button>
            <span>
              Trang {page + 1} / {totalPages}
            </span>
            <button
              className="btn btn-outline-dark"
              disabled={page + 1 >= totalPages}
              onClick={() => {
                setPage(page + 1);
              }}
            >
              Trang sau
            </button>
          </div>
        </>
      )}

      {/* Categories Tab Content */}
      {activeTab === "categories" && (
        <>
          <h2>Danh sách danh mục</h2>
          <div className="row mb-2">
            <div className="col-3 mt-2 mb-2">
              <button
                className="btn btn-success mt-3"
                onClick={() => setActiveTab("createCategory")}
              >
                ➕ Tạo danh mục mới
              </button>
            </div>
            <div className="col-9 d-flex align-items-end justify-content-end gap-3">
              <input
                className="form-control mb-3"
                style={{ maxWidth: 400 }}
                placeholder="Tìm kiếm theo tên danh mục..."
                value={categorySearch}
                onChange={(e) => {
                  setCategorySearch(e.target.value);
                  setCategoryPage(0);
                }}
              />
            </div>
          </div>
          <div className="col-12 mb-2 text-center">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ảnh</th>
                  <th>Tên</th>
                  <th>Mô tả</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="table-row-hover"
                    style={{ cursor: "pointer" }}
                    onClick={() => {
                      setSelectedCategoryId(category.id);
                    }}
                  >
                    <td>{category.id}</td>
                    <td>
                      {category.imageUrl ? (
                        <img
                          className="card-img-top bg-dark cover shadow-sm"
                          src={category.imageUrl}
                          alt={category.name}
                          style={{
                            maxWidth: "6rem",
                            maxHeight: "6rem",
                            objectFit: "cover",
                            borderRadius: "8px",
                          }}
                        />
                      ) : (
                        <div
                          className="d-flex align-items-center justify-content-center bg-light"
                          style={{
                            width: "6rem",
                            height: "6rem",
                            borderRadius: "8px",
                          }}
                        >
                          <span className="text-muted">No Image</span>
                        </div>
                      )}
                    </td>
                    <td>
                      <strong>{category.name}</strong>
                    </td>
                    <td>
                      <div
                        style={{
                          maxWidth: "200px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {category.description || "Không có mô tả"}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          category.isDisabled ? "bg-danger" : "bg-success"
                        }`}
                      >
                        {category.isDisabled ? "Ẩn" : "Hiển thị"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {categories.length === 0 && !error && (
              <div className="text-center text-muted mt-4">
                <p>Không có danh mục nào</p>
              </div>
            )}
          </div>

          {categoryTotalPages > 1 && (
            <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
              <button
                className="btn btn-outline-dark"
                disabled={categoryPage === 0}
                onClick={() => {
                  setCategoryPage(categoryPage - 1);
                }}
              >
                Trang trước
              </button>
              <span>
                Trang {categoryPage + 1} / {categoryTotalPages}
              </span>
              <button
                className="btn btn-outline-dark"
                disabled={categoryPage + 1 >= categoryTotalPages}
                onClick={() => {
                  setCategoryPage(categoryPage + 1);
                }}
              >
                Trang sau
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductListAdmin;
