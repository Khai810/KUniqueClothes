import React, { useState, useEffect } from "react";
import { searchProducts, getProductByIdAdmin } from "../../api/ProductApi";
import { createOrder } from "../../api/OrderApi";
import { getAllCustomer } from "../../api/UserApi";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";
import { useAuth } from "../frontStore/AuthContext";
import OffPriceLabel from "../common/offPrice";
const CreateOrder = ({ setActiveTab }) => {
  const { user } = useAuth();
  const [orderData, setOrderData] = useState({
    customerId: null,
    name: "",
    phone: "",
    note: "",
    paymentMethod: "CASH",
    discount: 0,
    tax: 0,
    type: "OFFLINE",
    staffId: user.id, // Mặc định là ID nhân viên hiện tại
  });

  const [productSearch, setProductSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(null);

  // Customer search states
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);

  // Tự động tìm kiếm khi người dùng gõ
  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (productSearch.trim().length >= 2) {
        try {
          const res = await searchProducts({
            name: productSearch,
            page: 0,
            size: 10,
          });
          setSearchResults(res.data.data.content || []);
          console.log("res.data.data.content: ", res.data.data.content);
          setShowSearch(true);
        } catch (err) {
          setSearchResults([]);
        }
      } else {
        setSearchResults([]);
        setShowSearch(false);
      }
    }, 300); // Delay 300ms để tránh gọi API quá nhiều

    return () => clearTimeout(searchTimeout);
  }, [productSearch]);

  // Tự động tìm kiếm khách hàng khi người dùng gõ
  useEffect(() => {
    const searchTimeout = setTimeout(async () => {
      if (customerSearch.trim().length >= 2) {
        try {
          const res = await getAllCustomer(0, 10, customerSearch);
          setCustomerSearchResults(res.data.data.content || []);
          console.log("Customer search results: ", res.data.data.content);
          setShowCustomerSearch(true);
        } catch (err) {
          console.error("Error searching customers:", err);
          setCustomerSearchResults([]);
        }
      } else {
        setCustomerSearchResults([]);
        setShowCustomerSearch(false);
      }
    }, 300);

    return () => clearTimeout(searchTimeout);
  }, [customerSearch]);

  // Thêm sản phẩm vào đơn hàng
  const handleAddProduct = async (product) => {
    setLoadingProduct(product.id);
    try {
      console.log("Getting product detail for:", product.id);
      const productDetail = await getProductByIdAdmin(product.id);
      console.log("Product detail response:", productDetail);

      if (productDetail && productDetail.data) {
        const selectedProduct = {
          id: productDetail.data.data.id,
          name: productDetail.data.data.name,
          productName: productDetail.data.data.name,
          price: productDetail.data.data.price,
          discountPercent: productDetail.data.data.discountPercent,
          // imageUrls: productDetail.data.imageUrls,
          sizes: productDetail.data.data.sizes || [],
          quantity: 1,
          selectedSize: null,
        };
        console.log("Adding product to order with sizes:", selectedProduct);
        setSelectedProducts([...selectedProducts, selectedProduct]);
        setProductSearch("");
      } else {
        // Fallback if API fails
        const selectedProduct = {
          ...product,
          quantity: 1,
          selectedSize: null,
          sizes: [],
        };
        setSelectedProducts([...selectedProducts, selectedProduct]);
      }
    } catch (error) {
      console.error("Error fetching product detail:", error);
      // Fallback if API fails
      const selectedProduct = {
        ...product,
        quantity: 1,
        selectedSize: null,
        sizes: [],
      };
      setSelectedProducts([...selectedProducts, selectedProduct]);
    }
    setLoadingProduct(null);
    setShowSearch(false);
  };

  // Cập nhật số lượng sản phẩm
  const handleQuantityChange = (index, quantity) => {
    if (quantity < 1) return;
    const updated = [...selectedProducts];
    updated[index].quantity = parseInt(quantity);
    setSelectedProducts(updated);
  };

  // Cập nhật size sản phẩm
  const handleSizeChange = (index, size) => {
    const updated = [...selectedProducts];
    updated[index].selectedSize = size;
    setSelectedProducts(updated);
  };

  // Xóa sản phẩm khỏi đơn hàng
  const handleRemoveProduct = (index) => {
    const updated = selectedProducts.filter((_, i) => i !== index);
    setSelectedProducts(updated);
  };

  // Tính tổng tiền
  const calculateTotal = () => {
    return selectedProducts.reduce((sum, product) => {
      const discountedPrice =
        product.price * (1 - (product.discountPercent || 0) / 100);
      return sum + discountedPrice * product.quantity;
    }, 0);
  };

  // Chọn khách hàng từ dropdown
  const handleSelectCustomer = (customer) => {
    setOrderData((prev) => ({
      ...prev,
      name: customer.fullName || "",
      phone: customer.phone || "",
      customerId: customer.id,
    }));
    setShowCustomerSearch(false);
    setCustomerSearch("");
  };

  // Xử lý thay đổi form
  const handleInputChange = (e) => {
    setOrderData({
      ...orderData,
      [e.target.name]: e.target.value,
    });
  };

  // Tạo đơn hàng
  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (selectedProducts.length === 0) {
      setError("Vui lòng chọn ít nhất 1 sản phẩm");
      return;
    }

    try {
      const payload = {
        ...orderData,
        totalAmount: calculateTotal(),
        items: selectedProducts.map((product) => ({
          productId: product.id,
          quantity: product.quantity,
          size: product.selectedSize,
        })),
      };
      console.log(payload);
      const orderRes = await createOrder(payload);
      console.log("Order created: ", orderRes.data.data);
      setSuccess("Tạo đơn hàng thành công!");
      setTimeout(() => {
        setActiveTab("orders");
      }, 2000);
    } catch (err) {
      setError(
        "Không thể tạo đơn hàng: " + (err.response?.data?.error || err.message)
      );
    }
  };

  return (
    <div className="container-fluid">
      <ScrollToTopOnMount />
      {error && <ErrorToast error={error} onClose={() => setError("")} />}
      {success && <div className="alert alert-success">{success}</div>}

      <h2>Tạo đơn hàng mới</h2>

      <form onSubmit={handleCreateOrder}>
        {/* Thông tin khách hàng */}
        <div className="row">
          <div className="col-md-6">
            <h4>Thông tin khách hàng</h4>
            <div className="mb-3">
              <label className="form-label">Nhân viên thu ngân</label>
              <input
                className="form-control"
                name="staffName"
                value={user.fullName}
                onChange={handleInputChange}
                disabled
              />
            </div>

            {/* Thanh tìm kiếm khách hàng */}
            <div className="mb-3 position-relative">
              <label className="form-label">Tìm khách hàng</label>
              <input
                type="text"
                className="form-control"
                placeholder="Tìm kiếm khách hàng theo tên hoặc SĐT (nhập ít nhất 2 ký tự)..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                onFocus={() =>
                  customerSearch.length >= 2 && setShowCustomerSearch(true)
                }
              />

              {/* Dropdown tự động hiện kết quả khách hàng */}
              {showCustomerSearch && customerSearch.length >= 2 && (
                <div
                  className="position-absolute w-100 bg-white border rounded shadow-lg"
                  style={{
                    top: "100%",
                    zIndex: 1000,
                    maxHeight: "300px",
                    overflowY: "auto",
                  }}
                >
                  {customerSearchResults.length === 0 ? (
                    <div className="p-3 text-muted">
                      Không tìm thấy khách hàng
                    </div>
                  ) : (
                    customerSearchResults.map((customer) => (
                      <div
                        key={customer.id}
                        className="p-2 border-bottom hover-bg-light"
                        style={{ cursor: "pointer" }}
                        onMouseDown={() => handleSelectCustomer(customer)}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div>
                              <strong>{customer.fullName}</strong>
                            </div>
                            <small className="text-muted">
                              {customer.phone} - {customer.email}
                            </small>
                          </div>
                          <span className="text-success">+ Chọn</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Họ tên *</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={orderData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Số điện thoại *</label>
              <input
                type="tel"
                className="form-control"
                name="phone"
                value={orderData.phone}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Ghi chú</label>
              <textarea
                className="form-control"
                name="note"
                value={orderData.note}
                onChange={handleInputChange}
                rows="2"
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Phương thức thanh toán *</label>
              <select
                className="form-select"
                name="paymentMethod"
                value={orderData.paymentMethod}
                onChange={handleInputChange}
                required
              >
                <option value="CASH">Thanh toán tiền mặt</option>
                <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
                <option value="CREDIT_CARD">Thẻ tín dụng</option>
              </select>
            </div>
          </div>

          {/* Chọn sản phẩm */}
          <div className="col-md-6">
            <h4>Chọn sản phẩm</h4>
            <div className="mb-3 position-relative">
              <input
                type="text"
                className="form-control"
                placeholder="Tìm kiếm sản phẩm (nhập ít nhất 2 ký tự)..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                onFocus={() => productSearch.length >= 2 && setShowSearch(true)}
              />

              {/* Dropdown tự động hiện kết quả */}
              {showSearch && productSearch.length >= 2 && (
                <div
                  className="position-absolute w-100 bg-white border rounded shadow-lg"
                  style={{
                    top: "100%",
                    zIndex: 1000,
                    maxHeight: "300px",
                    overflowY: "auto",
                  }}
                >
                  {searchResults.length === 0 ? (
                    <div className="p-3 text-muted">
                      Không tìm thấy sản phẩm
                    </div>
                  ) : (
                    searchResults.map((product) => (
                      <div
                        key={product.id}
                        className="p-2 border-bottom hover-bg-light"
                        style={{ cursor: "pointer" }}
                        onMouseDown={() => handleAddProduct(product)} // Dùng onMouseDown thay vì onClick để tránh blur
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div>
                              <strong>{product.name}</strong>
                            </div>
                            <small className="text-muted">
                              {OffPriceLabel({ product }).offPrice}
                            </small>
                          </div>
                          {loadingProduct === product.id ? (
                            <div
                              className="spinner-border spinner-border-sm text-primary"
                              role="status"
                            >
                              <span className="visually-hidden">
                                Loading...
                              </span>
                            </div>
                          ) : (
                            <span className="text-success">+ Thêm</span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Sản phẩm đã chọn */}
            <h6>Sản phẩm đã chọn:</h6>
            <div className="border rounded p-3" style={{ minHeight: "200px" }}>
              {selectedProducts.length === 0 ? (
                <p className="text-muted">Chưa chọn sản phẩm nào</p>
              ) : (
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Tên</th>
                      <th>Giá</th>
                      <th>Size</th>
                      <th>SL</th>
                      <th>Tổng</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProducts.map((product, index) => (
                      <tr key={index}>
                        <td>{product.name}</td>
                        <td>{OffPriceLabel({ product }).offPrice}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={product.selectedSize || ""}
                            onChange={(e) =>
                              handleSizeChange(index, e.target.value)
                            }
                          >
                            <option value="">Chọn size</option>
                            {product.sizes?.map((sizeObj, sizeIndex) => (
                              <option key={sizeIndex} value={sizeObj.size}>
                                {sizeObj.size} (SL: {sizeObj.quantity})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            style={{ width: "70px" }}
                            value={product.quantity}
                            min="1"
                            onChange={(e) =>
                              handleQuantityChange(index, e.target.value)
                            }
                          />
                        </td>
                        <td>
                          {(() => {
                            const discountedPrice =
                              product.price *
                              (1 - (product.discountPercent || 0) / 100);
                            return (
                              discountedPrice * product.quantity
                            ).toLocaleString();
                          })()}{" "}
                          VND
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => handleRemoveProduct(index)}
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Tổng tiền */}
            <div className="mt-3 text-end">
              <h5>
                Tổng tiền:{" "}
                <span className="text-success">
                  {calculateTotal().toLocaleString()} VND
                </span>
              </h5>
            </div>
          </div>
        </div>

        {/* Nút submit */}
        <div className="text-center mt-4">
          <button
            type="submit"
            className="btn btn-primary me-2"
            disabled={selectedProducts.length === 0}
          >
            Tạo đơn hàng
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setActiveTab("orders")}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateOrder;
