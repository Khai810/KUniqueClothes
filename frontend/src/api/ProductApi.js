import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_BASE_URL;

export const getAllProducts = (page, size, name, categoryId, available) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/products/admin`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      page,
      size,
      name,
      categoryId,
      available,
    },
  });
};

export const getLandingPage = () => axios.get(`${BASE_URL}/products/landing`);

export const searchProducts = (params) => {
  // Bỏ các giá trị null, undefined, chuỗi rỗng
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(
      ([_, v]) => v !== null && v !== undefined && v !== ""
    )
  );

  return axios.get(`${BASE_URL}/products/search`, { params: filteredParams });
};

export const getRelatedProducts = (page = 0, size = 4, categoryId, excludeId) =>
  axios.get(`${BASE_URL}/products/search`, {
    params: { page, size, categoryId, excludeId },
  });

export const getProductById = (id) => axios.get(`${BASE_URL}/products/${id}`);

export const getProductByIdAdmin = (id) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/products/admin/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createProduct = (productData) => {
  const token = localStorage.getItem("jwtToken");
  return axios.post(`${BASE_URL}/products/admin`, productData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateProduct = (id, productData) => {
  const token = localStorage.getItem("jwtToken");
  return axios.put(`${BASE_URL}/products/admin/${id}`, productData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const deleteProduct = (id) =>
  axios.post(`${BASE_URL}/products/admin/${id}/disable`);

export const getProductStats = (year, month) => {
  const token = localStorage.getItem("jwtToken");
  const params = { year };
  if (month && month > 0) {
    params.month = month;
  }

  return axios.get(`${BASE_URL}/products/admin/stats`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params,
  });
};
