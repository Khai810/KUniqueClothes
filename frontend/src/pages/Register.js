import { useState } from "react";
import { createCustomer } from "../api/UserApi";
import { login } from "../api/AuthApi";
import ErrorToast from "../components/common/ErrorToast";
function Register() {
  const [form, setForm] = useState({
    password: "",
    fullName: "",
    phone: "",
    email: "",
    dob: "",
  });
  const [error, setError] = useState("");
  const [notiError, setNotiError] = useState("");
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    console.log(form);
    await createCustomer({
      password: form.password,
      fullName: form.fullName,
      phone: form.phone,
      email: form.email,
      dob: form.dob,
    }).catch((err) => {
      setNotiError(
        (err.response && "Đăng kí: " + err.response?.data.error) ||
          "Không thể đăng kí"
      );
    });
    // Đăng nhập tự động sau khi đăng ký thành công
    const loginRes = await login({
      email: form.email,
      password: form.password,
    }).catch((err) => {
      setNotiError(
        (err.response && "Đăng nhập: " + err.response?.data.error) ||
          "Không thể đăng nhập"
      );
    });
    console.log("loginRes:", loginRes); // Xem backend trả về gì
    try {
      const token = loginRes.data?.token;
      if (token) {
        localStorage.setItem("jwtToken", token);
        alert("Đăng ký và đăng nhập thành công!");
        window.location.href = "/products";
      } else {
        setError("Đăng nhập tự động thất bại!");
      }
    } catch {
      setNotiError("Lỗi đăng kí");
    }
  };

  return (
    <div className="container mt-5">
      {notiError && (
        <ErrorToast
          error={notiError}
          onClose={() => {
            setNotiError("");
          }}
        />
      )}
      <h2 className="mb-4 text-center"> Đăng ký tài khoản </h2>
      <div className="row">
        <div className="col-2"> </div>
        <form
          onSubmit={handleSubmit}
          className="col-8 border rounded p-4 shadow-sm bg-white stretch-card"
        >
          <div className="form-group row mb-5">
            <label className="col-sm-2 col-form-label"> Số điện thoại </label>
            <div className="col-sm-10">
              <input
                type="text"
                className="form-control"
                name="phone"
                required
                value={form.phone}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group row mb-5">
            <label className="col-sm-2 col-form-label"> Mật khẩu </label>
            <div className="col-sm-10">
              <input
                type="password"
                className="form-control"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </div>
          </div>
          <div className="form-group row mb-5">
            <label className="col-sm-2 col-form-label"> Họ và Tên </label>
            <div className="col-sm-10">
              <input
                type="text"
                className="form-control"
                name="fullName"
                required
                value={form.fullName}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group row mb-5">
            <label className="col-sm-2 col-form-label"> Email </label>
            <div className="col-sm-10">
              <input
                type="text"
                className="form-control"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group row mb-5">
            <label className="col-sm-2 col-form-label"> Ngày sinh </label>
            <div className="col-sm-10">
              <input
                type="date"
                className="form-control"
                name="dob"
                required
                value={form.dob}
                onChange={handleChange}
              />
            </div>
          </div>
          {error && <div className="alert alert-danger"> {error} </div>}
          <button type="submit" className="btn btn-dark w-100">
            Đăng ký
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;
