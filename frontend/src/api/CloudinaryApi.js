import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_BASE_URL;

export const getSignature = () => {
  const token = localStorage.getItem("jwtToken");
  return axios.get(`${BASE_URL}/upload/sign`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const uploadFile = (cloudName, formData) =>
  axios.post(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    formData
  );

export const deleteFile = (publicId) => {
  const token = localStorage.getItem("jwtToken");
  return axios.delete(`${BASE_URL}/upload/${publicId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
