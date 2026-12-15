import { Link } from "react-router-dom";

function Hero({ categories = "", breadcrumb = [] }) {
  // Nếu categories là mảng, lấy tên đầu tiên
  const categoryName =
    Array.isArray(categories) && categories.length > 0
      ? categories[0].name || categories[0]
      : categories;

  return (
    <div className="container">
      <nav className="d-none d-lg-block" aria-label="breadcrumb">
        <ol className="breadcrumb">
          {breadcrumb.length > 0 ? (
            breadcrumb.map((item, index) => (
              <li
                key={index}
                className={`breadcrumb-item ${!item.link ? "active" : ""}`}
                aria-current={!item.link ? "page" : undefined}
              >
                {item.link ? (
                  <Link to={item.link}>{item.name}</Link>
                ) : (
                  item.name
                )}
              </li>
            ))
          ) : (
            <li className="breadcrumb-item active" aria-current="page">
              {categoryName || "Tất cả sản phẩm"}
            </li>
          )}
        </ol>
      </nav>
      <div className="d-lg-none">
        <div className="dropdown">
          <button
            className="btn btn-outline-dark dropdown-toggle w-100"
            type="button"
            id="dropdownMenuButton"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            Danh mục
          </button>
          {/* Nếu bạn muốn hiển thị dropdown, truyền mảng categories, còn nếu chỉ là tên thì bỏ phần này */}
          {Array.isArray(categories) && categories.length > 0 ? (
            <ul
              className="dropdown-menu w-100"
              aria-labelledby="dropdownMenuButton"
            >
              {categories.map((category, index) => (
                <li key={index}>
                  <Link
                    className="dropdown-item"
                    to={`/products${
                      category.id !== 0 ? `?categoryId=${category.id}` : ""
                    }`}
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default Hero;
