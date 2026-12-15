import React, { useEffect, useState } from "react";
import { useLocation, useHistory } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ScrollToTopOnMount from "../template/ScrollToTopOnMount";
import { searchProducts } from "../api/ProductApi";
import { getAllCategories } from "../api/CategoryApi";
import ErrorToast from "../components/common/ErrorToast"; // Thêm import

import Hero from "../components/frontStore/Hero";
import Product from "../components/frontStore/Product";
import ProductH from "../components/frontStore/ProductH";
import FilterMenuLeft from "../components/frontStore/FilterMenuLeft";
import LoadingOverlay from "../components/frontStore/LoadingOverlay";

function ProductList() {
  const location = useLocation();
  const history = useHistory();
  const [page, setPage] = useState(0);
  const [size] = useState(8);
  const [totalPages, setTotalPages] = useState(0);
  const [viewType, setViewType] = useState({ grid: true });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const queryParams = new URLSearchParams(location.search);
  const categoryId = queryParams.get("categoryId")
    ? parseInt(queryParams.get("categoryId"))
    : null;
  const initialSearch = queryParams.get("name") || "";

  const minPriceFromUrl = queryParams.get("minPrice")
    ? Number(queryParams.get("minPrice"))
    : null;
  const maxPriceFromUrl = queryParams.get("maxPrice")
    ? Number(queryParams.get("maxPrice"))
    : Infinity;

  // Sửa: Thêm isApplied để kiểm soát trạng thái bộ lọc
  const [filters, setFilters] = useState({
    minPrice: null,
    maxPrice: Infinity,
    isApplied: false,
  });

  const [search, setSearch] = useState(initialSearch);

  // Thêm effect này để đồng bộ search với URL khi URL thay đổi (ví dụ khi back/forward)
  useEffect(() => {
    setSearch(initialSearch);
    // eslint-disable-next-line
  }, [initialSearch]);

  // Sửa: Hàm xử lý search
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleSearchSubmit = () => {
    const trimmedSearch = search.trim();
    const newParams = new URLSearchParams();
    if (categoryId !== null) newParams.set("categoryId", categoryId.toString());
    if (filters.minPrice !== null)
      newParams.set("minPrice", filters.minPrice.toString());
    if (filters.maxPrice !== Infinity && filters.maxPrice !== null)
      newParams.set("maxPrice", filters.maxPrice.toString());
    if (trimmedSearch) newParams.set("name", trimmedSearch);
    history.push(`/products?${newParams.toString()}`);
  };

  useEffect(() => {
    setError(""); // Reset error trước khi fetch
    async function fetchCategories() {
      try {
        const categoriesRes = await getAllCategories();
        const allProducts = [{ id: 0, name: "Tất cả sản phẩm" }];
        setCategories([...allProducts, ...categoriesRes.data.data]);
      } catch (err) {
        setError(
          (err.response && "Danh mục: " + err.response.data.error) ||
            "Không tìm thấy danh mục"
        );
      }
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(""); // Reset error trước khi fetch

    searchProducts({
      page,
      size,
      categoryId: categoryId !== null ? categoryId : undefined,
      name: search || undefined,
      minPrice:
        filters.minPrice !== null && filters.isApplied
          ? filters.minPrice
          : undefined,
      maxPrice:
        filters.maxPrice !== Infinity && filters.isApplied
          ? filters.maxPrice
          : undefined,
    })
      .then((res) => {
        setProducts(res.data.data.content || []);
        setTotalPages(res.data.data.totalPages || 0);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi lấy sản phẩm:", err);
        setError(
          (err.response && "Sản phẩm: " + err.response.data.error) ||
            "Không tìm thấy sản phẩm"
        );
        setLoading(false);
      });
  }, [page, size, categoryId, search, filters]);

  // Sửa: Hàm xử lý bộ lọc từ FilterMenuLeft
  const handleApplyFilters = (newFilters) => {
    const updatedFilters = {
      minPrice:
        newFilters.minPrice !== undefined && newFilters.minPrice !== null
          ? newFilters.minPrice
          : null,
      maxPrice:
        newFilters.maxPrice !== undefined && newFilters.maxPrice !== null
          ? newFilters.maxPrice
          : Infinity,
      isApplied: true, // Sửa: Đặt isApplied thành true
    };
    setFilters(updatedFilters);

    const newParams = new URLSearchParams();
    if (categoryId !== null) newParams.set("categoryId", categoryId.toString());
    if (updatedFilters.minPrice !== null)
      newParams.set("minPrice", updatedFilters.minPrice.toString());
    if (
      updatedFilters.maxPrice !== Infinity &&
      updatedFilters.maxPrice !== null
    )
      newParams.set("maxPrice", updatedFilters.maxPrice.toString());
    if (search) newParams.set("name", search);
    history.push(`/products?${newParams.toString()}`);
  };

  // Sửa: Xử lý categoryId null cho breadcrumb
  const category =
    categoryId !== null
      ? categories.find((cat) => cat.id === Number(categoryId)) || {
          id: 0,
          name: "Tất cả sản phẩm",
        }
      : { id: 0, name: "Tất cả sản phẩm" };

  const breadcrumb = [
    { name: "Tất cả sản phẩm", link: "/products" },
    ...(category.id !== 0 ? [{ name: category.name, link: null }] : []),
  ];

  function changeViewType() {
    setViewType({
      grid: !viewType.grid,
    });
  }

  function getPageNumbers(current, total) {
    const delta = 2; // số trang trước/sau
    const range = [];

    const left = Math.max(1, current - delta);
    const right = Math.min(total, current + delta);

    for (let i = left; i <= right; i++) {
      range.push(i);
    }

    if (left > 2) {
      range.unshift("...");
      range.unshift(1);
    } else if (left === 2) {
      range.unshift(1);
    }

    if (right < total - 1) {
      range.push("...");
      range.push(total);
    } else if (right === total - 1) {
      range.push(total);
    }

    return range;
  }

  return (
    <div className="container-fluid mt-5 py-4 px-xl-5">
      <ScrollToTopOnMount />

      {/* Thêm ErrorToast */}
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}

      <Hero categories={categories} breadcrumb={breadcrumb} />
      <div className="row mb-3 d-block d-lg-none">
        <div className="col-12">
          <div id="accordionFilter" className="accordion shadow-sm">
            <div className="accordion-item">
              <h2 className="accordion-header" id="headingOne">
                <button
                  className="accordion-button fw-bold collapsed"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseFilter"
                  aria-expanded="false"
                  aria-controls="collapseFilter"
                >
                  Filter Products
                </button>
              </h2>
            </div>
            <div
              id="collapseFilter"
              className="accordion-collapse collapse"
              data-bs-parent="#accordionFilter"
            >
              <div className="accordion-body p-0">
                <FilterMenuLeft
                  categories={categories}
                  onApplyFilters={handleApplyFilters}
                  minPrice={minPriceFromUrl}
                  maxPrice={maxPriceFromUrl}
                />
                {/* Sửa: Thêm onApplyFilters */}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4 mt-lg-3">
        <div className="d-none d-lg-block col-lg-2">
          <div className="border rounded shadow-sm">
            <FilterMenuLeft
              categories={categories}
              onApplyFilters={handleApplyFilters}
              minPrice={minPriceFromUrl}
              maxPrice={maxPriceFromUrl}
            />{" "}
            {/* Sửa: Thêm onApplyFilters */}
          </div>
        </div>
        <div className="col-lg-9">
          <div className="d-flex flex-column h-100">
            <div className="row mb-3">
              <div className="col-lg-3 d-none d-lg-block"></div>
              <div className="col-lg-9 col-xl-5 offset-xl-4 d-flex flex-row search-container">
                {" "}
                {/* Sửa: Thêm search-container */}
                <div className="input-group">
                  <input
                    key="search-input"
                    className="form-control"
                    type="text"
                    placeholder="Tên sản phẩm..."
                    aria-label="search input"
                    value={search}
                    onChange={handleSearchChange}
                  />
                  <button
                    className="btn btn-outline-dark"
                    onClick={handleSearchSubmit}
                  >
                    <FontAwesomeIcon icon={["fas", "search"]} />
                  </button>
                </div>
                <button
                  className="btn btn-outline-dark ms-2 d-none d-lg-inline"
                  onClick={changeViewType}
                >
                  <FontAwesomeIcon
                    icon={["fas", viewType.grid ? "th-list" : "th-large"]}
                  />
                </button>
              </div>
            </div>
            <div
              className={
                "row row-cols-1 row-cols-md-2 row-cols-lg-2 g-3 mb-4 flex-shrink-0 " +
                (viewType.grid ? "row-cols-xl-4" : "row-cols-xl-2")
              }
            >
              {loading && <LoadingOverlay />}
              {!error &&
                products.map((p) =>
                  viewType.grid ? (
                    <Product key={p.id} product={p} />
                  ) : (
                    <ProductH key={p.id} product={p} />
                  )
                )}
            </div>
            <div className="d-flex align-items-center mt-auto">
              <span className="text-muted small d-none d-md-inline">
                Showing {page + 1} of {totalPages} Pages
              </span>
              <nav aria-label="Page navigation example" className="ms-auto">
                <ul className="pagination my-0">
                  <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
                    <button
                      className="page-link"
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </button>
                  </li>

                  {getPageNumbers(page + 1, totalPages).map((p, i) => (
                    <li
                      key={i}
                      className={`page-item ${p === page + 1 ? "active" : ""}`}
                    >
                      {p === "..." ? (
                        <span className="page-link">...</span>
                      ) : (
                        <button
                          className="page-link"
                          onClick={() => setPage(p - 1)}
                        >
                          {p}
                        </button>
                      )}
                    </li>
                  ))}

                  <li
                    className={`page-item ${
                      page === totalPages - 1 ? "disabled" : ""
                    }`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductList;
