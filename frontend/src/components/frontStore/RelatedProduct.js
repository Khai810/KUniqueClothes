import { Link } from "react-router-dom";
import OffPriceLabel from "../common/offPrice";

function RelatedProduct({ product }) {
  const { offPrice, offLabel } = OffPriceLabel({ product });

  return (
    <Link
      to={`/products/${product.id}`}
      className="col text-decoration-none"
      href="!#"
      replace
    >
      <div className="card">
        {offLabel}
        <img
          className="card-img-top bg-dark cover shadow-sm"
          height="350"
          alt={product.name}
          src={product.thumbnail}
        />
        <div className="card-body">
          <h5 className="card-title text-dark text-truncate">{product.name}</h5>
          <p className="card-text text-muted">{offPrice}</p>
        </div>
      </div>
    </Link>
  );
}

export default RelatedProduct;
