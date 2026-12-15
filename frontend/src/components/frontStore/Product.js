import { Link } from "react-router-dom";
import OffPriceLabel from "../common/offPrice";

function Product({ product }) {
  const { offPrice, offLabel } = OffPriceLabel({ product });
  return (
    <div className="col">
      <Link
        to={`/products/${product.id}`}
        className="col text-decoration-none"
        href="!#"
        replace
      >
        <div className="card trans">
          {offLabel}
          <img
            className="card-img-top bg-dark cover shadow-sm"
            height="450"
            alt={product.name}
            src={product.thumbnail}
          />
          <div className="card-body">
            <h5 className="card-title text-dark text-truncate">
              {product.name}
            </h5>
            <p className="card-text text-muted mb-0">{offPrice}</p>
            <div className="d-grid d-block"></div>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default Product;
