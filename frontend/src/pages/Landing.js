import Banner from "../components/frontStore/Banner";
import Product from "../components/frontStore/Product";
import ScrollToTopOnMount from "../template/ScrollToTopOnMount";
import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { getLandingPage } from "../api/ProductApi";
import { getAllCategories } from "../api/CategoryApi";
import ErrorToast from "../components/common/ErrorToast";

function Landing() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    setError("");
    getLandingPage()
      .then((res) => {
        setProducts(res.data.data);
      })
      .catch((err) => {
        setError(
          (err.response && "Sản phẩm: " + err.response?.data.error) ||
            "Không tìm thấy sản phẩm"
        );
      });
    getAllCategories()
      .then((res) => {
        console.log("res: ", res);
        setCategories(res.data.data);
      })
      .catch((err) => {
        setError(
          (err.response && "Danh mục: " + err.response?.data.error) ||
            "Không tìm thấy danh mục"
        );
      });
  }, []);

  return (
    <>
      <ScrollToTopOnMount />
      <Banner />
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}
      <div className="d-flex flex-column bg-white py-4">
        <p className="text-center px-5">
          Mang đến những sản phẩm thời trang chất lượng, hợp xu hướng, giá trị
          xứng đáng, giúp khách hàng tự tin và khác biệt
        </p>
        <div className="d-flex justify-content-center">
          <Link to="/products" className="btn btn-primary" replace>
            Xem sản phẩm
          </Link>
        </div>
      </div>
      <h2 className="text-muted text-center mt-4 mb-3">Sản phẩm mới nhất</h2>
      <div className="container pb-5 px-lg-5">
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 px-md-5">
          {products.slice(0, 6).map((p) => (
            <Product key={p.id} product={p} />
          ))}
        </div>
      </div>
      <div className="row">
        {categories.map((category) => (
          <React.Fragment key={category.id}>
            {category.imageUrl && (
              <div
                className="col-6 col-md-4 p-2"
                style={{
                  backgroundImage: `url(${category.imageUrl})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  height: 200,
                  marginBottom: 16,
                  borderRadius: 2,
                }}
              >
                <Link
                  to={`/products?categoryId=${category.id}`}
                  className="d-flex align-items-center justify-content-center h-100 w-100 text-white text-decoration-none"
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.4)",
                    fontSize: 24,
                    fontWeight: "bold",
                    textShadow: "1px 1px 2px rgba(0, 0, 0, 0.7)",
                  }}
                >
                  {category.name}
                </Link>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </>
  );
}

export default Landing;
