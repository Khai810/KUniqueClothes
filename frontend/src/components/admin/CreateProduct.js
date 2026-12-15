import React, { useState, useEffect } from "react";
import { createProduct } from "../../api/ProductApi";
import { getSignature, uploadFile } from "../../api/CloudinaryApi";
import { getAllCategories } from "../../api/CategoryApi";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";

const defaultProduct = {
  name: "",
  price: 0,
  discountPercent: 0,
  description: "",
  color: "",
  inStock: true,
  available: true,
  thumbnail: "",
  imageUrls: [],
  categoryId: "",
  sizes: [
    { size: "S", quantity: 0 },
    { size: "M", quantity: 0 },
    { size: "L", quantity: 0 },
  ],
};

const CreateProduct = ({ setActiveTab }) => {
  const [product, setProduct] = useState(defaultProduct);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllCategories()
      .then((res) => setCategories(res.data.data))
      .catch((err) => {
        console.error("Lỗi khi lấy danh mục:", err);
        setError(
          (err.response && "Danh mục: " + err.response?.data.error) ||
            "Không tìm thấy danh mục"
        );
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleRemoveImage = (index) => {
    const updatedImages = [...product.imageUrls];
    updatedImages.splice(index, 1);
    setProduct({ ...product, imageUrls: updatedImages });
  };

  const handleAddSize = () => {
    setProduct({
      ...product,
      sizes: [...product.sizes, { size: "", quantity: 0 }],
    });
  };

  const handleRemoveSize = (index) => {
    const newSizes = [...product.sizes];
    newSizes.splice(index, 1);
    setProduct({ ...product, sizes: newSizes });
  };

  const handleSizeFieldChange = (index, field, value) => {
    const newSizes = [...product.sizes];
    newSizes[index][field] = field === "quantity" ? parseInt(value) : value;
    setProduct({ ...product, sizes: newSizes });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...product,
      color:
        typeof product.color === "string"
          ? product.color.split(",").map((c) => c.trim())
          : product.color,
      inStock: product.inStock === "true" || product.inStock === true,
      available: product.available === "true" || product.available === true,
      categoryId: parseInt(product.categoryId),
    };
    console.log("payload: ", payload);
    createProduct(payload)
      .then(() => {
        alert("Tạo sản phẩm thành công!");
        setActiveTab("products");
      })
      .catch(() => alert("Tạo sản phẩm thất bại!"));
  };

  const uploadImageToCloudinary = async (file) => {
    try {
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
      throw err;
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
        ← Quay lại danh sách sản phẩm
      </button>
      <h2>Tạo sản phẩm mới</h2>
      <form className="row col-10" onSubmit={handleSubmit}>
        <div className="col-4 mb-3">
          <label className="form-label">Tên sản phẩm</label>
          <div className="col-8 mb-3">
            <input
              className="form-control"
              name="name"
              value={product.name}
              onChange={handleChange}
              required
            />{" "}
          </div>
        </div>
        <div className="col-3 mb-3">
          <label className="form-label">Giá</label>
          <div className="col-8 mb-3">
            <input
              className="form-control"
              type="number"
              name="price"
              value={product.price}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="col-2 mb-3">
          <label className="form-label">Giảm giá (%)</label>
          <div className="col-8 mb-3">
            <input
              className="form-control"
              type="number"
              name="discountPercent"
              value={product.discountPercent}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="col-3 mb-3">
          <label className="form-label">Danh mục</label>
          <select
            className="form-select"
            style={{ width: "300px" }}
            value={product.categoryId}
            onChange={(e) =>
              setProduct({
                ...product,
                categoryId: e.target.value,
              })
            }
            required
          >
            <option value="">Chọn danh mục</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 mb-3">
          <label className="form-label">Mô tả</label>
          <div className="col-10 mb-3">
            <textarea
              className="form-control"
              name="description"
              value={product.description}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="col-4 mb-3">
          <label className="form-label">Màu sắc (cách nhau bằng dấu `,`)</label>
          <div className="col-10 mb-3">
            <input
              className="form-control"
              name="color"
              value={product.color}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="col-4 mb-3">
          <label className="form-label">Còn hàng (inStock)</label>
          <div className="col-5 mb-3">
            <select
              className="form-select"
              name="inStock"
              value={product.inStock.toString()}
              onChange={handleChange}
            >
              <option value="true">Còn hàng</option>
              <option value="false">Hết hàng</option>
            </select>
          </div>
        </div>

        <div className="col-4 mb-3">
          <label className="form-label">Hiển thị (Available)</label>
          <div className="col-5 mb-3">
            <select
              className="form-select"
              name="available"
              value={product.available.toString()}
              onChange={handleChange}
            >
              <option value="true">Hiển thị</option>
              <option value="false">Ẩn</option>
            </select>
          </div>
        </div>

        <div className="col-6 mb-3">
          <label className="form-label">Thumbnail sản phẩm</label>
          {product.thumbnail && (
            <div className="d-flex flex-wrap ">
              <img
                src={product.thumbnail}
                alt="thumbnail"
                style={{
                  width: 100,
                  height: 100,
                  objectFit: "cover",
                  borderRadius: 8,
                }}
              />
            </div>
          )}
          <div className="d-flex mt-2 col-10">
            <input
              className="form-control"
              placeholder="URL thumbnail"
              value={product.thumbnail}
              onChange={(e) =>
                setProduct({ ...product, thumbnail: e.target.value })
              }
            />
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (file) {
                  const url = await uploadImageToCloudinary(file);
                  setProduct({ ...product, thumbnail: url });
                }
              }}
            />
          </div>
        </div>

        <div className="col-6 mb-3">
          <label className="form-label">Ảnh sản phẩm</label>
          <div className="d-flex flex-wrap gap-2">
            {product.imageUrls.map((url, index) => (
              <div key={index} className="position-relative">
                <img
                  src={url}
                  alt={`img-${index}`}
                  style={{
                    width: 100,
                    height: 100,
                    objectFit: "cover",
                    borderRadius: 8,
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-danger position-absolute top-0 end-0"
                  onClick={() => handleRemoveImage(index)}
                >
                  x
                </button>
              </div>
            ))}
          </div>
          <div className="col-10 mt-2">
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (file) {
                  const url = await uploadImageToCloudinary(file);
                  setProduct({
                    ...product,
                    imageUrls: [...product.imageUrls, url],
                  });
                }
              }}
            />
          </div>
        </div>

        <div className="col-6 b-3">
          <label className="form-label">Kích thước & Tồn kho</label>
          <button
            type="button"
            className="btn btn-sm btn-primary float-end mb-3"
            onClick={handleAddSize}
          >
            Thêm size
          </button>
          <ul className="list-group col-12 mb-2">
            {product.sizes.map((sizeObj, index) => (
              <li
                key={index}
                className="list-group-item d-flex align-items-center gap-2"
              >
                <div className="col-4">
                  <input
                    type="text"
                    className="form-control"
                    style={{ width: 100 }}
                    value={sizeObj.size}
                    onChange={(e) =>
                      handleSizeFieldChange(index, "size", e.target.value)
                    }
                    placeholder="Size"
                  />
                </div>
                <div className="col-5">
                  <input
                    type="number"
                    className="form-control"
                    style={{ width: 100 }}
                    value={sizeObj.quantity}
                    onChange={(e) =>
                      handleSizeFieldChange(index, "quantity", e.target.value)
                    }
                    placeholder="Số lượng"
                  />
                </div>
                <div className="col-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => handleRemoveSize(index)}
                  >
                    Xóa
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-6 mb-3 mt-5 text-center align-content-end">
          <button className="btn btn-success me-2" type="submit">
            Tạo sản phẩm
          </button>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => setActiveTab("products")}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateProduct;
