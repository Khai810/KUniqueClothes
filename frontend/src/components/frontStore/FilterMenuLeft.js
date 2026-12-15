import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

function FilterMenuLeft({
  categories = [],
  onApplyFilters,
  minPrice = null,
  maxPrice = Infinity,
}) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const selectedCategoryId = params.get("categoryId")
    ? Number(params.get("categoryId"))
    : 0;

  const [min, setMin] = useState(minPrice === null ? "" : minPrice.toString());
  const [max, setMax] = useState(
    maxPrice === Infinity ? "" : maxPrice.toString()
  );

  // Khi props minPrice/maxPrice thay đổi (ví dụ khi refresh), cập nhật lại state
  useEffect(() => {
    setMin(minPrice === null ? "" : minPrice.toString());
    setMax(maxPrice === Infinity ? "" : maxPrice.toString());
  }, [minPrice, maxPrice]);

  const handleApplyFilters = () => {
    const filters = {
      minPrice: min === "" ? null : Number(min),
      maxPrice: max === "" ? Infinity : Number(max),
    };
    onApplyFilters(filters);
  };

  if (!categories.length)
    return <div className="text-center">Không có danh mục</div>;

  return (
    <ul className="list-group list-group-flush rounded">
      <li className="list-group-item d-none d-lg-block">
        <h5 className="mt-1 mb-2">Duyệt theo danh mục</h5>
        <div className="d-flex flex-wrap my-2">
          {categories.map((category, index) => (
            <Link
              key={index}
              to={`/products${
                category.id !== 0 ? `?categoryId=${category.id}` : ""
              }`}
              className={`btn btn-sm rounded-pill me-2 mb-2 ${
                selectedCategoryId === category.id
                  ? "btn-dark text-white"
                  : "btn-outline-dark"
              }`}
              replace
            >
              {category.name}
            </Link>
          ))}
        </div>
      </li>
      <li className="list-group-item">
        <h5 className="mt-1 mb-2">Khoảng giá</h5>
        <div className="d-grid d-block mb-3">
          <div className="form-floating mb-2">
            <input
              type="number"
              className="form-control"
              id="minPrice"
              placeholder="Min"
              value={min}
              onChange={(e) => setMin(e.target.value)}
            />
            <label htmlFor="minPrice">Giá tối thiểu</label>
          </div>
          <div className="form-floating mb-2">
            <input
              type="number"
              className="form-control"
              id="maxPrice"
              placeholder="Max"
              value={max}
              onChange={(e) => setMax(e.target.value)}
            />
            <label htmlFor="maxPrice">Giá tối đa</label>
          </div>
          <button
            className="btn btn-outline-dark mb-2 mt-5"
            onClick={() => {
              setMin("");
              setMax("");
              onApplyFilters({ minPrice: null, maxPrice: Infinity });
            }}
            type="button"
          >
            Hủy lọc
          </button>
          <button className="btn btn-dark mb-2" onClick={handleApplyFilters}>
            Áp dụng
          </button>
        </div>
      </li>
    </ul>
  );
}

export default FilterMenuLeft;
