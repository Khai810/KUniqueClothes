import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link, useHistory } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../components/frontStore/AuthContext";
import { useAppSelector, useAppDispatch } from "../hooks";
import { removeFromCart, updateQuantity, clearCart } from "../slice";
import "./header.css";
import Cart from "../components/frontStore/Cart";

function Header() {
  const [openedDrawer, setOpenedDrawer] = useState(false);
  const { user, loading, logout } = useAuth();
  const history = useHistory();
  const cart = useAppSelector((state) => state.cart);
  const [bump, setBump] = useState(false);
  const [isShow, setIsShow] = useState(false);
  const dispatch = useAppDispatch();
  const logo = process.env.PUBLIC_URL + "/logo.jpg";

  //Tinh tong so luong cart
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  useEffect(() => {
    if (totalQuantity === 0) {
      return;
    } else {
      setBump(true);
    }

    const timer = setTimeout(() => {
      setBump(false);
    }, 150);

    return () => {
      clearTimeout(timer);
    };
  }, [totalQuantity]);

  function toggleDrawer() {
    setOpenedDrawer(!openedDrawer);
  }

  function changeNav(event) {
    if (openedDrawer) {
      setOpenedDrawer(false);
    }
  }

  function handleQuantityChange(id, selectedSize, quantity) {
    if (quantity > 0) {
      dispatch(updateQuantity({ id, selectedSize, quantity }));
    }
  }

  function handleRemoveItem(id, selectedSize) {
    dispatch(removeFromCart({ id, selectedSize }));
  }

  return (
    <header>
      <nav className="navbar fixed-top navbar-expand-lg navbar-light bg-white border-bottom">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/" onClick={changeNav}>
            <img src={logo} alt="Logo" width="50" />
            <span className="ms-2 h5">Shop Quần Áo</span>
          </Link>

          <div
            className={
              "navbar-collapse offcanvas-collapse " +
              (openedDrawer ? "open" : "")
            }
          >
            <ul className="navbar-nav me-auto mb-lg-0">
              <li className="nav-item mx-2">
                <Link
                  to="/products"
                  className="nav-link"
                  replace
                  onClick={changeNav}
                >
                  Sản Phẩm
                </Link>
              </li>
              <li className="nav-item mx-2">
                <Link
                  to="/orders"
                  className="nav-link"
                  replace
                  onClick={changeNav}
                >
                  Tra cứu đơn hàng
                </Link>
              </li>
              <li className="nav-item mx-2">
                <Link
                  to="/about"
                  className="nav-link"
                  replace
                  onClick={changeNav}
                >
                  Giới thiệu
                </Link>
              </li>
              {user?.isStaff && (
                <li className="nav-item">
                  <Link className="nav-link" to="/admin">
                    Trang quản lý
                  </Link>
                </li>
              )}
            </ul>
            <button
              type="button"
              className="btn btn-outline-dark me-3 d-none d-lg-inline"
              onClick={() => setIsShow(!isShow)}
            >
              <FontAwesomeIcon icon={["fas", "shopping-cart"]} />
              <span className="ms-3 badge rounded-pill bg-dark">
                {totalQuantity}
              </span>
            </button>
            <ul className="navbar-nav mb-2 mb-lg-0">
              <li className="nav-item dropdown">
                <a
                  href="!#"
                  className="nav-link dropdown-toggle"
                  data-toggle="dropdown"
                  id="userDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <FontAwesomeIcon icon={["fas", "user-alt"]} />
                </a>
                <ul
                  className="dropdown-menu dropdown-menu-end"
                  aria-labelledby="userDropdown"
                >
                  {loading ? (
                    <li className="dropdown-item">Đang tải...</li>
                  ) : !user ? (
                    <>
                      <li>
                        <Link
                          to="/login"
                          className="dropdown-item"
                          onClick={changeNav}
                        >
                          Đăng nhập
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/signup"
                          className="dropdown-item"
                          onClick={changeNav}
                        >
                          Đăng ký
                        </Link>
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <Link
                          to={`/profile/${user.id}`}
                          className="dropdown-item"
                          onClick={changeNav}
                        >
                          Hồ sơ của {user.fullName || "bạn"}
                        </Link>
                      </li>
                      <li>
                        <Link
                          to="/login"
                          className="dropdown-item"
                          onClick={async () => {
                            await logout();
                            dispatch(clearCart()); // hoặc dispatch(clearCart()) nếu đã import
                            history.push("/login");
                          }}
                        >
                          Đăng xuất
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </li>
            </ul>
          </div>

          <div className="d-inline-block d-lg-none">
            <button
              type="button"
              className="btn btn-outline-dark"
              onClick={() => setIsShow(!isShow)} // Thêm onClick như button desktop
            >
              <FontAwesomeIcon icon={["fas", "shopping-cart"]} />
              <span
                className={`ms-3 badge rounded-pill bg-dark ${
                  bump ? "bump" : ""
                }`}
              >
                {totalQuantity}
              </span>
            </button>
            <button
              className="navbar-toggler p-0 border-0 ms-3"
              type="button"
              onClick={toggleDrawer}
            >
              <span className="navbar-toggler-icon"></span>
            </button>
          </div>
        </div>
      </nav>
      {/* Thay thế modalCart bằng Cart component */}
      <Cart
        isShow={isShow}
        cart={cart}
        setIsShow={setIsShow}
        handleQuantityChange={handleQuantityChange}
        handleRemoveItem={handleRemoveItem}
        history={history}
      />
    </header>
  );
}

export default Header;
