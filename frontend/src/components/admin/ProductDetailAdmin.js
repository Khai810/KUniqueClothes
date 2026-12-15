import React, { useEffect, useState } from "react";
import {
  updateProduct,
  deleteProduct,
  getProductByIdAdmin,
} from "../../api/ProductApi";
import { deleteFile, getSignature, uploadFile } from "../../api/CloudinaryApi";
import { getAllCategories } from "../../api/CategoryApi";
import ScrollToTopOnMount from "../../template/ScrollToTopOnMount";
import ErrorToast from "../common/ErrorToast";

const ProductDetailAdmin = ({ productId, setSelectedProductId }) => {
  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryMode, setCategoryMode] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getProductByIdAdmin(productId)
      .then((res) => {
        setProduct(res.data.data);
        console.log("res.data.data: ", res.data.data);
      })
      .catch((err) => {
        console.error("Lỗi khi lấy sản phẩm:", err);
        setError(
          (err.response && "Sản phẩm: " + err.response?.data.error) ||
            "Không tìm thấy sản phẩm"
        );
      });
  }, [productId]);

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

  const handleUpdate = (e) => {
    e.preventDefault();
    // convert color string to array
    const updatedProduct = {
      ...product,
      color:
        typeof product.color === "string"
          ? product.color.split(",").map((c) => c.trim())
          : product.color,
      inStock: product.inStock === "true" || product.inStock === true,
      available: product.available === "true" || product.available === true,
    };
    console.log("updatedProduct: ", updatedProduct);
    updateProduct(productId, updatedProduct)
      .then(() => alert("Cập nhật thành công!"))
      .catch(() => alert("Cập nhật thất bại!"));
  };

  const handleDelete = () => {
    if (window.confirm("Bạn chắc chắn muốn xóa sản phẩm này?")) {
      deleteProduct(productId)
        .then(() => {
          alert("Đã xóa sản phẩm");
          setSelectedProductId(null);
        })
        .catch(() => alert("Xóa thất bại!"));
    }
  };

  const handleRemoveImage = async (index) => {
    const url = product.imageUrls[index];
    const matches = url.match(/\/([^\/]+)\.[a-z]{3}$/);
    const publicId = matches ? matches[1] : null;
    console.log("publicId: ", publicId);
    if (!publicId) {
      alert("Không lấy được publicId ảnh!");
      return;
    }
    const success = await deleteImageFromCloudinary(publicId);
    if (success) {
      const updatedImages = [...product.imageUrls];
      updatedImages.splice(index, 1);
      setProduct({ ...product, imageUrls: updatedImages });
    } else {
      alert("Xoá ảnh thất bại!");
    }
  };

  const handlRemoveThumbnail = async () => {
    const url = product.thumbnail;
    const matches = url.match(/\/([^\/]+)\.[a-z]{3}$/);
    const publicId = matches ? matches[1] : null;
    console.log("publicId: ", publicId);
    if (!publicId) {
      alert("Không lấy được publicId ảnh!");
      return;
    }
    const success = await deleteImageFromCloudinary(publicId);
    if (success) {
      setProduct({ ...product, thumbnail: null });
    } else {
      alert("Xoá ảnh thất bại!");
    }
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
      setError("Upload ảnh thất bại!");
      throw err;
    }
  };

  const deleteImageFromCloudinary = async (publicId) => {
    // Gọi API backend để xoá ảnh trên Cloudinary
    // Ví dụ: POST /api/upload/delete với { publicId }
    const res = await deleteFile(publicId);
    if (res.data.message === "File deleted") return "success";
  };

  if (!product) return <p>Đang tải sản phẩm...</p>;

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
        onClick={() => setSelectedProductId(null)}
      >
        ← Quay lại danh sách sản phẩm
      </button>
      <h2>Chỉnh sửa {product.name}</h2>

      <form className="row col-10" onSubmit={handleUpdate}>
        <div className="col-2 mb-3">
          <label className="form-label">ID sản phẩm</label>
          <div className="col-8 mb-3">
            <input
              className="form-control"
              name="id"
              value={product.id}
              onChange={handleChange}
              disabled
            />
          </div>
        </div>

        <div className="col-3 mb-3">
          <label className="form-label">Tên sản phẩm</label>
          <div className="col-8 mb-3">
            <input
              className="form-control"
              name="name"
              value={product.name}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="col-2 mb-3">
          <label className="form-label">Giá</label>
          <div className="col-8 mb-3">
            <input
              className="form-control"
              type="number"
              name="price"
              value={product.price}
              onChange={handleChange}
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
            />
          </div>
        </div>

        <div className="col-3 mb-3">
          <label className="form-label">Danh mục</label>
          <div className="col-10 mb-3">
            {!categoryMode ? (
              <div className="d-flex align-items-center gap-3">
                <span>
                  {categories.find((cat) => cat.id === product.categoryId)
                    ?.name || `ID: ${product.categoryId}`}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => setCategoryMode(true)}
                >
                  Thay đổi
                </button>
              </div>
            ) : (
              <div className="d-flex gap-2 align-items-center">
                <select
                  className="form-select"
                  style={{ width: "300px" }}
                  value={product.categoryId}
                  onChange={(e) =>
                    setProduct({
                      ...product,
                      categoryId: parseInt(e.target.value),
                    })
                  }
                >
                  <option disabled>Chọn danh mục</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-sm btn-success"
                  onClick={() => setCategoryMode(false)}
                >
                  OK
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 mb-3">
          <label className="form-label">Mô tả</label>
          <div className="col-12 mb-3">
            <textarea
              className="form-control"
              name="description"
              value={product.description}
              onChange={handleChange}
              rows="12"
            />
          </div>
        </div>

        <div className="col-4 mb-3">
          <label className="form-label">Màu sắc (cách nhau bằng dấu `,`)</label>
          <div className="col-10 mb-3">
            <input
              className="form-control"
              name="color"
              value={
                Array.isArray(product.color)
                  ? product.color.join(", ")
                  : product.color
              }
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
            <div className="d-flex flex-wrap">
              <div className="position-relative">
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
                <button
                  type="button"
                  className="btn btn-sm btn-danger position-absolute top-0 end-0"
                  onClick={() => handlRemoveThumbnail()}
                >
                  x
                </button>
              </div>
            </div>
          )}
          <div className="d-flex mt-2 col-10">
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
          <div className="mt-2 col-10">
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
          {/* <div className="mt-2 col-4 float-end">
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleAddImage}
            >
              Thêm ảnh
            </button>
          </div> */}
        </div>

        <div className="col-6 mb-3">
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
                    className="form-control float-end"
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
                    className="btn btn-sm btn-danger float-end mx-2"
                    onClick={() => handleRemoveSize(index)}
                  >
                    Xoá
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-6 mb-3">
          <div className="col-9 float-end">
            <label className="form-label">Ngày tạo</label>
            <div className="col-10 mb-3">
              <input
                className="form-control mb-3"
                value={product.createdAt}
                disabled
              />
            </div>
            <label className="form-label">Cập nhật lần cuối</label>
            <div className="col-10 mb-3">
              <input
                className="form-control"
                value={product.updatedAt}
                disabled
              />
            </div>
            <div className="col-12 mt-5">
              <button className="btn btn-success me-2" type="submit">
                Lưu
              </button>
              <button
                className="btn btn-danger mx-3"
                type="button"
                onClick={handleDelete}
              >
                Xóa sản phẩm
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductDetailAdmin;
