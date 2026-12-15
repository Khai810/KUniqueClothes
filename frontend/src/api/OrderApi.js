import axios from "axios";
const BASE_URL = process.env.REACT_APP_API_BASE_URL;

export const createOrder = (payload) =>
  axios.post(`${BASE_URL}/orders`, payload);

export const getOrderStatus = (id) =>
  axios.get(`${BASE_URL}/orders/${id}/status`);

export const getOrderById = (id) => {
  return axios.get(`${BASE_URL}/orders/${id}`);
};

export const getAllOrder = (page, size, search, status) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/orders/admin`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      page,
      size,
      search,
      status,
    },
  });
};

export const getOrderByCustomerId = (customerId) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/orders/customers`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      customerId,
    },
  });
};

export const getOrderStats = (year, month) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/orders/admin/stats`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      year,
      month,
    },
  });
};

export const updateOrderStatus = (orderId, status) => {
  const token = localStorage.getItem("jwtToken");
  return axios.put(
    `${BASE_URL}/orders/admin/${orderId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        status,
      },
    }
  );
};

export const getOrderStatusStats = (year, month) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/orders/admin/status-stats`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      year,
      month,
    },
  });
};
