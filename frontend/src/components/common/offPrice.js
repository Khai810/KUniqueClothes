import React from "react";

function OffPriceLabel({ product }) {
  // Kiểm tra product và price
  if (!product || typeof product.price !== "number") {
    return {
      offPrice: <span>Giá không khả dụng</span>,
      offLabel: null,
    };
  }

  // Định dạng giá gốc
  const originalPrice = product.price.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });

  let offPrice = <span className="text-dark">{originalPrice}</span>;
  let offLabel = null;

  // Tính giá giảm nếu discountPercent > 0
  if (product.discountPercent && product.discountPercent > 0) {
    const discounted = product.price * (1 - product.discountPercent / 100);
    const discountedPrice = Math.round(discounted).toLocaleString("vi-VN", {
      style: "currency",
      currency: "VND",
    });

    offPrice = (
      <>
        <del className="text-muted me-2">{originalPrice}</del>
        <span className="fw-bold text-dark">{discountedPrice}</span>
      </>
    );

    offLabel = (
      <div
        className="badge bg-dark py-2 text-white position-absolute"
        style={{ top: "0.5rem", left: "0.5rem" }}
      >
        {product.discountPercent}% OFF
      </div>
    );
  }

  return { offPrice, offLabel };
}

export default OffPriceLabel;
