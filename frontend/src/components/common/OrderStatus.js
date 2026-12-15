import React from "react";

// Utility functions for order status
export const getStatusBadgeClass = (status) => {
  switch (status) {
    case "COMPLETED":
      return "bg-success";
    case "SHIPPING":
      return "bg-primary";
    case "PREPARING":
      return "bg-warning text-dark";
    case "CANCELLED":
      return "bg-danger";
    case "UNPAID":
      return "bg-secondary";
    default:
      return "bg-light text-dark";
  }
};

export const getStatusDisplayName = (status) => {
  switch (status) {
    case "COMPLETED":
      return "Hoàn thành";
    case "SHIPPING":
      return "Đang giao";
    case "PREPARING":
      return "Đang chuẩn bị";
    case "CANCELLED":
      return "Đã hủy";
    case "UNPAID":
      return "Chưa thanh toán";
    default:
      return status;
  }
};

// OrderStatus Badge Component
const OrderStatus = ({ status, showText = true, className = "" }) => {
  const badgeClass = getStatusBadgeClass(status);
  const displayName = getStatusDisplayName(status);

  return (
    <span className={`badge ${badgeClass} ${className}`}>
      {showText ? displayName : status}
    </span>
  );
};

export default OrderStatus;
