import React, { useState, useEffect } from "react";
import { useAuth } from "../components/frontStore/AuthContext";
import { Link, useHistory, useLocation, useParams } from "react-router-dom";
import ProductListAdmin from "../components/admin/ProductListAdmin";
import ProductDetailAdmin from "../components/admin/ProductDetailAdmin";
import CreateProduct from "../components/admin/CreateProduct";
import CategoryDetailAdmin from "../components/admin/CategoryDetailAdmin";
import CreateCategory from "../components/admin/CreateCategory";
import OrderListAdmin from "../components/admin/OrderListAdmin";
import OrderDetailAdmin from "../components/admin/OrderDetailAdmin";
import UserListAdmin from "../components/admin/UserListAdmin";
import CreateOrder from "../components/admin/CreateOrder";
import StaffListAdmin from "../components/admin/StaffListAdmin";

const Dashboard = () => {
  const { user } = useAuth();
  const history = useHistory();
  const location = useLocation();
  const { tab, id } = useParams(); // Lấy params từ URL
  const urlParams = new URLSearchParams(location.search);

  const [activeTab, setActiveTab] = useState("orders");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Sync activeTab với URL params - LUÔN gọi useEffect trước khi return
  useEffect(() => {
    if (tab) {
      if (id) {
        if (tab === "products" && id !== "create") {
          setSelectedProductId(id);
          setActiveTab("products");
        } else if (tab === "products" && id === "create") {
          setActiveTab("create");
          setSelectedProductId(null);
        } else if (tab === "orders") {
          setSelectedOrderId(id);
          setActiveTab("orders");
        } else if (tab === "categories") {
          setSelectedCategoryId(id);
          setActiveTab("categories");
        } else if (tab === "staff") {
          setActiveTab("staff");
        }
      } else {
        setActiveTab(tab);
        setSelectedProductId(null);
        setSelectedCategoryId(null);
        setSelectedOrderId(null);
      }
    } else {
      setActiveTab("orders");
      setSelectedProductId(null);
      setSelectedCategoryId(null);
      setSelectedOrderId(null);
    }
  }, [tab, id]);

  // Kiểm tra quyền truy cập sau khi hooks đã được gọi
  if (
    !user?.isStaff &&
    !user?.role?.includes("STAFF") &&
    !user?.role?.includes("ADMIN")
  ) {
    return (
      <div className="container mt-5 text-center">
        <h3>Bạn không có quyền truy cập trang này</h3>
        <Link to="/" className="btn btn-primary">
          Về trang chủ
        </Link>
      </div>
    );
  }

  // Hàm thay đổi tab và cập nhật URL
  const handleTabChange = (newTab, itemId = null) => {
    setActiveTab(newTab);
    if (itemId) {
      history.push(`/admin/${newTab}/${itemId}`);
    } else {
      history.push(`/admin/${newTab}`);
    }
  };

  // Hàm set selected product và cập nhật URL
  const handleSetSelectedProductId = (productId) => {
    setSelectedProductId(productId);
    history.push(`/admin/products/${productId}`);
    setActiveTab("products");
  };

  // Hàm set selected order và cập nhật URL
  const handleSetSelectedOrderId = (orderId) => {
    setSelectedOrderId(orderId);
    setActiveTab("orders"); // Set activeTab trước
    history.push(`/admin/orders/${orderId}`);
  };

  // Hàm set selected category và cập nhật URL
  const handleSetSelectedCategoryId = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setActiveTab("categories");
    history.push(`/admin/categories/${categoryId}`);
  };

  return (
    <div className="container-fluid" style={{ marginTop: "70px" }}>
      <div className="row min-vh-100">
        {/* Sidebar */}
        <div className="col-2 bg-dark text-white p-4">
          <h3 className="mb-4">Admin Dashboard</h3>
          <ul className="nav flex-column">
            <li className="nav-item">
              <button
                className={`nav-link btn btn-link text-start ${
                  activeTab === "createOrder" ? "text-warning" : "text-white"
                }`}
                onClick={() => handleTabChange("createOrder")}
              >
                ➕ Tạo đơn hàng
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link btn btn-link text-start ${
                  activeTab === "orders" ? "text-warning" : "text-white"
                }`}
                onClick={() => handleTabChange("orders")}
              >
                🧾 Xem đơn hàng
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link btn btn-link text-start ${
                  activeTab === "products" ? "text-warning" : "text-white"
                }`}
                onClick={() => handleTabChange("products")}
              >
                📦 Sản phẩm & Danh mục
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link btn btn-link text-start ${
                  activeTab === "customers" ? "text-warning" : "text-white"
                }`}
                onClick={() => handleTabChange("customers")}
              >
                👤 Người dùng
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link btn btn-link text-start ${
                  activeTab === "staff" ? "text-warning" : "text-white"
                }`}
                onClick={() => handleTabChange("staff")}
              >
                👥 Quản lý nhân viên
              </button>
            </li>
          </ul>
        </div>

        {/* Nội dung */}
        <div className="col-10 p-4">
          {activeTab === "products" &&
            !selectedProductId &&
            !selectedCategoryId && (
              <ProductListAdmin
                setSelectedProductId={handleSetSelectedProductId}
                setSelectedCategoryId={handleSetSelectedCategoryId}
                setActiveTab={setActiveTab}
                defaultTab={urlParams.get("tab") || "products"}
              />
            )}
          {activeTab === "products" && selectedProductId && (
            <ProductDetailAdmin
              productId={selectedProductId}
              setSelectedProductId={() => {
                setSelectedProductId(null);
                setActiveTab("products");
                history.push("/admin/products"); // Xóa ID khỏi URL
              }}
            />
          )}
          {activeTab === "create" && (
            <CreateProduct setActiveTab={handleTabChange} />
          )}
          {activeTab === "categories" && selectedCategoryId && (
            <CategoryDetailAdmin
              categoryId={selectedCategoryId}
              setSelectedCategoryId={() => {
                setSelectedCategoryId(null);
                setActiveTab("products"); // Return to products tab, not categories
                history.push("/admin/products?tab=categories"); // Return to products page with categories tab
              }}
            />
          )}
          {activeTab === "createCategory" && (
            <CreateCategory setActiveTab={setActiveTab} />
          )}
          {activeTab === "orders" && !selectedOrderId && (
            <OrderListAdmin setSelectedOrderId={handleSetSelectedOrderId} />
          )}
          {activeTab === "orders" && selectedOrderId && (
            <OrderDetailAdmin
              orderId={selectedOrderId}
              setSelectedOrderId={() => {
                setSelectedOrderId(null);
                setActiveTab("orders");
                history.push("/admin/orders"); // Xóa ID khỏi URL
              }}
            />
          )}
          {activeTab === "customers" && (
            <UserListAdmin
              setSelectedOrderId={handleSetSelectedOrderId}
              setActiveTab={handleTabChange}
            />
          )}
          {activeTab === "createOrder" && (
            <CreateOrder setActiveTab={setActiveTab} />
          )}
          {activeTab === "staff" && <StaffListAdmin />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
