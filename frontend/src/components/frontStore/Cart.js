import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import OffPriceLabel from "../common/offPrice";

function Cart({
  isShow,
  cart,
  setIsShow,
  handleQuantityChange,
  handleRemoveItem,
  history,
}) {
  if (!isShow || cart.length === 0) return null;
  return (
    <>
      {/* Overlay */}
      <div
        className="modal-backdrop fade show"
        style={{ zIndex: 1059 }}
        onClick={() => setIsShow(false)}
      ></div>
      {/* Modal */}
      <div
        className="modal_cart"
        id="cartModal"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
        style={{ zIndex: 1060 }}
      >
        <div
          className="modal-dialog modal-dialog-centered"
          style={{ maxWidth: "800px" }}
          role="document"
        >
          <div className="modal-content">
            <div className="modal-header border-bottom-0">
              <h5 className="modal-title" id="exampleModalLabel">
                Your Shopping Cart
              </h5>
              <button
                type="button"
                className="btn-close"
                data-dismiss="modal"
                aria-label="Close"
                onClick={() => setIsShow(false)}
              ></button>
            </div>
            <div
              className="modal-body p-3"
              style={{
                maxHeight: "50vh",
                overflowY: "auto",
                minHeight: "120px",
              }}
            >
              {cart.map((item) => {
                const { offPrice } = OffPriceLabel({ product: item });
                return (
                  <div
                    key={item.id + (item.selectedSize || "")}
                    className="card bg-light shadow-lg position-relative d-flex flex-row mb-3 cart-item"
                    style={{ minHeight: "180px" }}
                  >
                    <img
                      src={item.imageUrl}
                      className="card-img-left"
                      alt={item.name}
                      style={{
                        width: "140px",
                        height: "140px",
                        objectFit: "cover",
                        margin: "16px",
                      }}
                    />
                    <div className="card-body py-2 px-3 d-flex flex-column flex-grow-1 gap-2">
                      <div className="flex-grow-1">
                        <h6 className="card-title mb-1 text-truncate">
                          {item.name}
                        </h6>
                        <p className="card-text mb-1 small">
                          Size: {item.selectedSize}
                        </p>
                        <p className="card-text mb-1 small">{offPrice}</p>
                        <div className="d-flex align-items-center mb-1">
                          <span className="me-2 small">Số lượng:</span>
                          <input
                            type="number"
                            className="form-control form-control-sm w-auto"
                            value={item.quantity}
                            min="1"
                            style={{ width: "60px" }}
                            onChange={(e) =>
                              handleQuantityChange(
                                item.id,
                                item.selectedSize,
                                parseInt(e.target.value)
                              )
                            }
                          />
                        </div>
                        <p className="card-text mb-0 small mt-3 align-items-center">
                          Tổng:{" "}
                          <span className="text-success">
                            {(
                              item.price *
                              (1 - (item.discountPercent || 0) / 100) *
                              item.quantity
                            ).toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })}
                          </span>
                          <button
                            className="btn btn-danger btn-sm ms-auto float-end"
                            onClick={() =>
                              handleRemoveItem(item.id, item.selectedSize)
                            }
                          >
                            <FontAwesomeIcon icon={["fas", "trash"]} />
                          </button>
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="modal-footer border-top-0 d-flex justify-content-between">
              <div className="col-12 d-flex justify-content-end mt-2">
                <h5>
                  Total:{" "}
                  <span className="price text-success">
                    {cart
                      .reduce(
                        (sum, item) =>
                          sum +
                          item.price *
                            (1 - (item.discountPercent || 0) / 100) *
                            item.quantity,
                        0
                      )
                      .toLocaleString("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      })}
                  </span>
                </h5>
              </div>
              <button
                type="button"
                className="btn btn-outline-dark"
                data-dismiss="modal"
                onClick={() => setIsShow(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => {
                  // Kiểm tra tất cả sản phẩm đã chọn size chưa
                  const missingSize = cart.find(
                    (item) => item.size && !item.selectedSize
                  );
                  if (missingSize) {
                    alert(
                      `Vui lòng chọn size cho sản phẩm "${missingSize.name}" trước khi thanh toán!`
                    );
                    return;
                  }
                  setIsShow(false);
                  history.push("/checkout");
                }}
              >
                Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Cart;
