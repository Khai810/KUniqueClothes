import { Link } from "react-router-dom";
import OffPriceLabel from "../common/offPrice";

function FeatureProduct({ product }) {
  const { offPrice, offLabel } = OffPriceLabel({ product });
  return (
    <div className="col">
      <div className="card shadow-sm">
        <Link to={`/products/${product.id}`}>
          {offLabel}
          <img
            className="card-img-top bg-dark cover"
            height="240"
            alt={product.name}
            src={product.imageUrl}
          />
        </Link>
        <div className="card-body">
          <h5 className="card-title text-center">{product.name}</h5>
          <p className="card-text text-center text-muted">{offPrice}</p>
          <div className="d-grid gap-2">
            <Link
              to={`/products/${product.id}`}
              className="btn btn-outline-dark"
              replace
            >
              Detail
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FeatureProduct;
