import Template from "./template/Template";
import ProductDetail from "./pages/ProductDetail";
import { BrowserRouter, Switch, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import ProductList from "./pages/ProductList";
import LoginForm from "./pages/LoginForm";
import Register from "./pages/Register";
import UserProfile from "./pages/UserProfile";
import { AuthProvider } from "./components/frontStore/AuthContext";
import CheckOut from "./pages/CheckOut";
import Dashboard from "./pages/Dashboard";
import PaymentReturn from "./components/frontStore/PaymentReturn";
import ThankYou from "./pages/ThankYou";
import OrderLookup from "./pages/OrderLookup";
import About from "./pages/About";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Template>
          <Switch>
            <Route path="/products" exact>
              <ProductList />
            </Route>
            <Route path="/signup" exact>
              <Register />
            </Route>
            <Route path="/login" exact>
              <LoginForm />
            </Route>
            <Route path="/products/:id" exact>
              <ProductDetail />
            </Route>
            <Route path="/profile/:id" exact>
              <UserProfile />
            </Route>
            <Route path="/checkout" exact>
              <CheckOut />
            </Route>
            <Route path="/payment-return" exact>
              <PaymentReturn />
            </Route>
            <Route path="/thank-you" exact>
              <ThankYou />
            </Route>
            <Route path="/orders" exact>
              <OrderLookup />
            </Route>
            <Route path="/order-tracking/:orderid" exact>
              <OrderLookup />
            </Route>
            <Route path="/about" exact>
              <About />
            </Route>
            <Route path="/" exact>
              <Landing />
            </Route>
            <Route path="/admin" exact>
              <Dashboard />
            </Route>
            <Route path="/admin/:tab" exact>
              <Dashboard />
            </Route>
            <Route path="/admin/:tab/:id" exact>
              <Dashboard />
            </Route>
          </Switch>
        </Template>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
