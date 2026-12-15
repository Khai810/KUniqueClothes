import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getProductById, getRelatedProducts } from "../api/ProductApi";
import { getCategoryById } from "../api/CategoryApi";
import RelatedProduct from "../components/frontStore/RelatedProduct";
import LoadingOverlay from "../components/frontStore/LoadingOverlay";
// import Ratings from "react-ratings-declarative";
import ScrollToTopOnMount from "../template/ScrollToTopOnMount";
import Hero from "../components/frontStore/Hero";
import OffPriceLabel from "../components/common/offPrice";
import { useAppDispatch } from "../hooks";
import { addToCart } from "../slice";
import ErrorToast from "../components/common/ErrorToast";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// const iconPath =
//   "M18.571 7.221c0 0.201-0.145 0.391-0.29 0.536l-4.051 3.951 0.96 5.58c0.011 0.078 0.011 0.145 0.011 0.223 0 0.29-0.134 0.558-0.458 0.558-0.156 0-0.313-0.056-0.446-0.134l-5.011-2.634-5.011 2.634c-0.145 0.078-0.29 0.134-0.446 0.134-0.324 0-0.469-0.268-0.469-0.558 0-0.078 0.011-0.145 0.022-0.223l0.96-5.58-4.063-3.951c-0.134-0.145-0.279-0.335-0.279-0.536 0-0.335 0.346-0.469 0.625-0.513l5.603-0.815 2.511-5.078c0.1-0.212 0.29-0.458 0.547-0.458s0.446 0.246 0.547 0.458l2.511 5.078 5.603 0.815c0.268 0.045 0.625 0.179 0.625 0.513z";

function ProductDetail() {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const [product, setProduct] = useState(null);
  const [categoryName, setCategoryName] = useState(""); // Thay vì categories
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");
        setLoading(true);
        const productRes = await getProductById(id);
        const productData = productRes.data.data;
        setProduct(productData);
        console.log(productRes.data.data);
        setSelectedImage(productData.thumbnail || ""); // <-- Thêm dòng này
        // Lấy category name từ product.categoryId
        const categoryRes = await getCategoryById(productData.categoryId);
        setCategoryName(categoryRes.data.data.name);
        console.log(categoryRes.data);

        // Lấy related products
        const relatedRes = await getRelatedProducts(
          0,
          4,
          productData.categoryId,
          id
        );
        setRelatedProducts(relatedRes.data.data.content || []);
        console.log(relatedRes.data.data.content);
        setLoading(false);
      } catch (err) {
        setError("Không thể tải sản phẩm, danh mục hoặc sản phẩm liên quan");
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    // Chọn size đầu tiên còn hàng nếu có
    if (product?.sizes?.length) {
      const firstAvailable = product.sizes.find((s) => s.quantity > 0);
      setSelectedSize(firstAvailable ? firstAvailable.size : "");
    }
  }, [product]);

  const { offPrice, offLabel } = OffPriceLabel({ product });

  if (!product)
    return <div className="text-center mt-5">Không tìm thấy sản phẩm</div>;

  const breadcrumb = [
    { name: "Tất cả sản phẩm", link: "/products" },
    { name: categoryName, link: `/products?categoryId=${product.categoryId}` },
    { name: product.name, link: null },
  ];

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Vui lòng chọn size trước khi thêm vào giỏ hàng!");
      return;
    }
    const cartItem = {
      id: product.id,
      name: product.name,
      imageUrl: product.thumbnail,
      price: product.price,
      discountPercent: product.discountPercent,
      selectedSize,
    };
    dispatch(addToCart(cartItem));
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      alert("Vui lòng chọn size trước khi mua!");
      return;
    }
    const cartItem = {
      id: product.id,
      name: product.name,
      imageUrl: product.thumbnail,
      price: product.price,
      discountPercent: product.discountPercent,
      selectedSize,
    };
    dispatch(addToCart(cartItem));
    window.location.href = "/checkout";
  };

  return (
    <div className="container mt-5 py-4 px-xl-5">
      <ScrollToTopOnMount />
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}
      {loading && <LoadingOverlay />}
      <Hero categories={categoryName} breadcrumb={breadcrumb} />
      <div className="row mb-4">
        <div className="d-none d-lg-block col-lg-1">
          <div className="image-vertical-scroller">
            <div className="d-flex flex-column">
              <a
                key={0}
                href="!#"
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedImage(product.thumbnail);
                }}
              >
                <img
                  className={
                    "rounded mb-2 ratio " +
                    (selectedImage === product.thumbnail
                      ? "border border-primary border-3"
                      : "opacity-6")
                  }
                  alt={product.name}
                  src={product.thumbnail}
                  style={{
                    cursor: "pointer",
                    objectFit: "cover",
                  }}
                />
              </a>
              {product.imageUrls.map((img, i) => (
                <a
                  key={i}
                  href="!#"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedImage(img);
                  }}
                >
                  <img
                    className={
                      "rounded mb-2 ratio " +
                      (selectedImage === img
                        ? "border border-primary border-3"
                        : "opacity-6")
                    }
                    alt={product.name}
                    src={img}
                    style={{
                      cursor: "pointer",
                      objectFit: "cover",
                    }}
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="row">
            <div className="col-12 mb-4">
              <img
                className="border rounded ratio ratio-1x1"
                alt={product.name}
                src={selectedImage || product.thumbnail}
                style={{ width: "100%", maxHeight: 900, objectFit: "cover" }}
              />
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="d-flex flex-column h-100">
            <h2 className="mb-1 text-center">{product.name}</h2>
            {product.discountPercent !== 0 && (
              <h6 className="mb-1 text-center text-danger">
                {product.discountPercent}% Off
              </h6>
            )}

            <div className="mb-3 mt-2 text-center">
              <span className="me-2 fs-4">{offPrice}</span>
              {offLabel}
            </div>

            {/* Size selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="col-12 mb-3 text-center">
                {product.sizes.map((sz) => (
                  <button
                    key={sz.size}
                    className={`size-option btn btn-mb me-2 mb-2 ${
                      selectedSize === sz.size
                        ? "btn-dark text-white"
                        : "btn-outline-dark"
                    }`}
                    style={{ width: "4rem", position: "relative" }}
                    onClick={() => setSelectedSize(sz.size)}
                    type="button"
                    disabled={sz.quantity === 0}
                  >
                    {sz.size}
                    {sz.quantity === 0 && (
                      <span
                        style={{
                          position: "absolute",
                          right: 8,
                          top: 8,
                          color: "#dc3545",
                          fontWeight: "bold",
                          fontSize: "1.2em",
                          pointerEvents: "none",
                        }}
                        aria-label="Hết hàng"
                      >
                        ×
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className="row g-3 mb-4">
              <div className="col-12">
                <button
                  className="btn btn-outline-dark py-2 w-100"
                  onClick={handleAddToCart}
                  disabled={!selectedSize}
                >
                  Thêm vào giỏ hàng
                </button>
              </div>
              <div className="col-12">
                <button
                  className="btn btn-dark py-2 w-100"
                  onClick={handleBuyNow}
                  disabled={!selectedSize}
                >
                  Mua ngay
                </button>
              </div>
            </div>

            <h4 className="mb-0">Chi tiết sản phẩm</h4>
            <hr />
            <dl className="row">
              <dt className="col-sm-4">Danh mục</dt>
              <dd className="col-sm-8 mb-3">{categoryName}</dd>

              <dt className="col-sm-4">Màu sắc</dt>
              <dd className="col-sm-8 mb-3">
                {Array.isArray(product.color) && product.color.length > 0
                  ? product.color.map((clr, idx) => (
                      <span
                        key={idx}
                        style={{
                          display: "inline-block",
                          width: 24,
                          height: 24,
                          background: clr,
                          borderRadius: "50%",
                          border: "1px solid #ccc",
                          marginRight: 8,
                        }}
                        title={clr}
                      ></span>
                    ))
                  : "Không xác định"}
              </dd>

              <dt className="col-sm-4">Tình trạng</dt>
              <dd className="col-sm-8 mb-3">
                {product.inStock ? "Còn hàng" : "Hết hàng"}
              </dd>
            </dl>

            <h4 className="mb-0">Miêu tả</h4>
            <hr />
            <p className="lead flex-shrink-0">
              <small style={{ whiteSpace: "pre-line" }}>
                {product.description || "Chưa có mô tả"}
              </small>
            </p>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-12 mb-4">
          <hr />
          <h4 className="text-muted my-4">Sản phẩm liên quan</h4>
          <div className="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-3">
            {relatedProducts
              .filter((p) => p.id !== Number(id))
              .slice(0, 4)
              .map((p) => (
                <RelatedProduct key={p.id} product={p} />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
