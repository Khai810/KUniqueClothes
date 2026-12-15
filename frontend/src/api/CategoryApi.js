import axios from "axios";
const BASE_URL = process.env.REACT_APP_API_BASE_URL;

export const createCategory = (category) => {
  const token = localStorage.getItem("jwtToken");
  return axios.post(`${BASE_URL}/categories/admin`, category, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getCategoryById = (id) =>
  axios.get(`${BASE_URL}/categories/${id}`);

export const getCategoryByIdAdmin = (id) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/categories/admin/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getAllCategories = () => {
  return axios.get(`${BASE_URL}/categories`);
};

export const getAllCategoriesAdmin = (page = 0, size = 10, search = "") => {
  const params = { page, size };
  const token = localStorage.getItem("jwtToken");
  if (search) {
    params.search = search;
  }
  return axios.get(`${BASE_URL}/categories/admin`, {
    params,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const updateCategory = (id, category) => {
  const token = localStorage.getItem("jwtToken");
  return axios.put(`${BASE_URL}/categories/admin/${id}`, category, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
