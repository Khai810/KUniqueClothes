import { useState } from "react";
import { login } from "../api/AuthApi";
import { useAuth } from "../components/frontStore/AuthContext";
import ErrorToast from "../components/common/ErrorToast";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { user } = useAuth();

  if (user) {
    window.location.href = "/";
  }

  const handleLogin = async (e) => {
    setError("");
    e.preventDefault();
    try {
      const res = await login({
        email: email.trim(),
        password: password.trim(),
      });
      console.log(res.data);
      if (res.data.authenticated === "false") {
        setError("Sai số điện thoại hoặc mật khẩu");
        return;
      }
      const token = res.data.token;
      // Lưu token vào localStorage
      localStorage.setItem("jwtToken", token);

      alert("Đăng nhập thành công!");
      window.location.href = "/products"; // nếu muốn chuyển trang
    } catch (err) {
      setError("Đăng nhập thất bại");
    }
  };

  return (
    <div
      className="container d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh" }}
    >
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}
      <form
        onSubmit={handleLogin}
        className="border p-4 rounded shadow"
        style={{ width: "100%", maxWidth: "400px" }}
      >
        <h2 className="text-center mb-4">Đăng nhập</h2>

        <div className="mb-3">
          <label htmlFor="email" className="form-label">
            Email:
          </label>
          <input
            type="email"
            className="form-control"
            id="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập email"
          />
        </div>

        <div className="mb-3">
          <label htmlFor="password" className="form-label">
            Mật khẩu:
          </label>
          <input
            type="password"
            className="form-control"
            id="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
          />
        </div>

        <button type="submit" className="btn btn-primary w-100">
          Đăng nhập
        </button>
      </form>
    </div>
  );
}

export default LoginForm;
