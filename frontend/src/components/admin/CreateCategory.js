import React, { useState } from "react";
import { createCategory } from "../../api/CategoryApi";
import { getSignature, uploadFile, deleteFile } from "../../api/CloudinaryApi";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";

const defaultCategory = {
  name: "",
  imageUrl: "",
  description: "",
  isDisabled: false,
};

const CreateCategory = ({ setActiveTab }) => {
  const [category, setCategory] = useState(defaultCategory);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCategory((prev) => ({
      ...prev,
      [name]: name === "isDisabled" ? value === "true" : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createCategory(category)
      .then(() => {
        alert("Tạo danh mục thành công!");
        setActiveTab("categories");
      })
      .catch((err) => {
        console.error("Tạo danh mục thất bại:", err);
        setError(
          (err.response && "Tạo danh mục: " + err.response?.data.error) ||
            "Tạo danh mục thất bại!"
        );
      });
  };

  const uploadImageToCloudinary = async (file) => {
    try {
      setUploading(true);
      const res = await getSignature();
      const { apiKey, timestamp, signature, cloudName } = res.data.data;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      formData.append("folder", "products");

      const uploadRes = await uploadFile(cloudName, formData);
      console.log("uploadRes: ", uploadRes);
      return uploadRes.data.secure_url;
    } catch (err) {
      console.error("Upload thất bại:", err);
      setError("Upload ảnh thất bại!");
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const deleteImageFromCloudinary = async (publicId) => {
    try {
      const res = await deleteFile(publicId);
      if (res && res.data && res.data.message === "File deleted") return true;
      return false;
    } catch (err) {
      console.error("deleteFile error:", err);
      return false;
    }
  };

  const handleRemoveImage = async () => {
    if (category.imageUrl) {
      try {
        // Trích publicId từ URL (lấy tên file không có extension)
        const filename = category.imageUrl
          .split("/")
          .pop()
          .split("?")[0]
          .split("#")[0];
        const publicId = filename ? filename.replace(/\.[^.]+$/, "") : null;
        console.log("publicId: ", publicId);

        if (!publicId) {
          setError("Không lấy được publicId ảnh!");
          return;
        }

        const success = await deleteImageFromCloudinary(publicId);
        if (success) {
          setCategory({ ...category, imageUrl: "" });
        } else {
          setError("Xóa ảnh thất bại!");
        }
      } catch (err) {
        console.error("Xóa ảnh thất bại:", err);
        setError("Xóa ảnh thất bại!");
      }
    }
  };

  return (
    <div className="container-fluid">
      <ScrollToTopOnMount />
      {error && (
        <ErrorToast
          error={error}
          onClose={() => {
            setError("");
          }}
        />
      )}
      <button
        className="btn btn-secondary mb-3"
        onClick={() => setActiveTab("products")}
      >
        ← Quay lại danh sách danh mục
      </button>
      <h2>Tạo danh mục mới</h2>
      <form className="row col-10" onSubmit={handleSubmit}>
        <div className="col-6 mb-3">
          <label className="form-label">Tên danh mục</label>
          <div className="col-10 mb-3">
            <input
              className="form-control"
              name="name"
              value={category.name}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="col-6 mb-3">
          <label className="form-label">Hiển thị danh mục</label>
          <div className="col-10 mb-3">
            <select
              className="form-control"
              name="isDisabled"
              value={category.isDisabled ? "true" : "false"}
              onChange={handleChange}
              required
            >
              <option value="false">Hiển thị</option>
              <option value="true">Ẩn</option>
            </select>
            {category.isDisabled && (
              <div className="alert alert-warning mt-2" role="alert">
                <small>
                  <strong>⚠️ Cảnh báo:</strong> Khi ẩn danh mục này, tất cả sản
                  phẩm thuộc danh mục sẽ bị ẩn khỏi trang chủ và không thể mua
                  được.
                </small>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 mb-3">
          <label className="form-label">Mô tả</label>
          <div className="col-10 mb-3">
            <textarea
              className="form-control"
              name="description"
              value={category.description}
              onChange={handleChange}
              rows="4"
            />
          </div>
        </div>

        <div className="col-6 mb-3">
          <label className="form-label">Ảnh danh mục</label>
          {category.imageUrl && (
            <div className="d-flex flex-wrap mb-2">
              <div className="position-relative">
                <img
                  src={category.imageUrl}
                  alt="category"
                  style={{
                    width: 200,
                    height: 200,
                    objectFit: "cover",
                    borderRadius: 8,
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-danger position-absolute top-0 end-0"
                  onClick={handleRemoveImage}
                >
                  ×
                </button>
              </div>
            </div>
          )}
          <div className="d-flex mt-2 col-10 gap-2">
            <input
              className="form-control"
              placeholder="URL ảnh danh mục"
              value={category.imageUrl}
              onChange={(e) =>
                setCategory({ ...category, imageUrl: e.target.value })
              }
            />
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={async (e) => {
                const file = e.target.files[0];
                if (file) {
                  try {
                    const url = await uploadImageToCloudinary(file);
                    setCategory({ ...category, imageUrl: url });
                  } catch (err) {
                    // Error handled in uploadImageToCloudinary
                  }
                }
              }}
            />
            {uploading && (
              <div className="spinner-border spinner-border-sm" role="status">
                <span className="visually-hidden">Uploading...</span>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 mb-3 mt-3 text-center">
          <button
            className="btn btn-success me-2"
            type="submit"
            disabled={uploading}
          >
            {uploading ? "Đang upload..." : "Tạo danh mục"}
          </button>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => setActiveTab("categories")}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateCategory;
