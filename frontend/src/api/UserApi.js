import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_BASE_URL;

export const getCustomerById = (id) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/customers/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export async function createCustomer({
  password,
  fullName,
  phone,
  email,
  dob,
}) {
  try {
    const res = await axios.post(`${BASE_URL}/customers`, {
      password,
      fullName,
      phone,
      email,
      dob,
    });
    return res.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Đăng ký thất bại");
  }
}

export const updateUser = (id, userData) => {
  const token = localStorage.getItem("jwtToken");
  return axios.put(`${BASE_URL}/customers/${id}`, userData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const changePassword = (id, passwordData) => {
  const token = localStorage.getItem("jwtToken");
  return axios.put(`${BASE_URL}/accounts/${id}`, passwordData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getAllCustomerHavingAccount = (page, size, phone) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/customers/admin/with-account`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      page,
      size,
      phone,
    },
  });
};

export const getAllCustomer = (page, size, phone) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/customers`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: {
      page,
      size,
      phone,
    },
  });
};

// Thêm API lấy danh sách staff
export const getAllStaff = (page = 0, size = 10, search = "") => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/staffs`, {
    params: {
      page,
      size,
      search,
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Thêm API lấy thông tin staff theo ID
export const getStaffById = (id) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/staffs/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Tìm kiếm khách hàng theo số điện thoại
export const searchCustomerByPhone = (phone) => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/customers/phone/${phone}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

// Update staff information
export const updateStaff = (id, staffData) => {
  const token = localStorage.getItem("jwtToken");
  return axios.put(`${BASE_URL}/staffs/${id}`, staffData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
