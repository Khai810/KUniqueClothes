import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import OffPriceLabel from "../common/offPrice";

function ProductH({ product }) {
  const { offPrice, offLabel } = OffPriceLabel({ product });

  return (
    <div className="col">
      <div className="card shadow-sm">
        <div className="row g-0">
          <div className="col-4">
            <Link to={`/products/${product.id}`}>
              {offLabel}
              <img
                className="rounded-start bg-dark cover w-100 h-100"
                alt={product.name}
                src={product.thumbnail}
              />
            </Link>
          </div>
          <div className="col-8">
            <div className="card-body h-100">
              <div className="d-flex flex-column h-100 px-3">
                <h5 className="card-title text-dark text-truncate mb-1 fs-4">
                  {product.name}
                </h5>
                <span className="card-text text-muted mb-2 flex-shrink-0">
                  {offPrice}
                </span>
                <div className="mt-auto d-flex">
                  {/* XÓA toàn bộ nút này */}
                  {/* 
<button
  className="btn btn-outline-dark mt-3"
  onClick={() => {
    handleAdd(product);
  }}
>
  <FontAwesomeIcon icon={["fas", "cart-plus"]} /> Add to cart
</button>
*/}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductH;
