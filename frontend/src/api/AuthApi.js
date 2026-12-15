import axios from "axios";
const BASE_URL = process.env.REACT_APP_API_BASE_URL;

export async function login({ email, password }) {
  const res = await axios.post(`${BASE_URL}/auth/login`, {
    email,
    password,
  });
  return res.data; // res.data phải chứa token hoặc accessToken
}

export async function refreshToken() {
  const token = localStorage.getItem("jwtToken");
  const res = await axios.post(
    `${BASE_URL}/auth/refresh-token`,
    { token },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return res.data;
}

export const logout = () => {
  const token = localStorage.getItem("jwtToken");
  return axios.post(
    `${BASE_URL}/auth/logout`,
    { token },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};
