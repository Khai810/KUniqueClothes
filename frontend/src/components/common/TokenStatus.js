import React from "react";
import { useAuth } from "../frontStore/AuthContext";
import { useTokenTimer } from "../../hooks/useTokenTimer";

const TokenStatus = () => {
  const { user, refreshToken } = useAuth();
  const { timeLeft, isExpiringSoon, formattedTime } = useTokenTimer();

  // Show for both staff and customer users
  if (!user || !timeLeft) return null;

  const handleManualRefresh = async () => {
    const success = await refreshToken();
    if (success) {
      alert("Phiên đăng nhập đã được làm mới thành công!");
    } else {
      alert("Không thể làm mới phiên đăng nhập!");
    }
  };

  return (
    <div className="d-flex align-items-center me-3">
      <span
        className={`badge ${
          isExpiringSoon ? "bg-warning text-dark" : "bg-success"
        } me-2`}
        title={`Phiên đăng nhập còn lại: ${formattedTime}`}
      >
        ⏱️ {formattedTime}
      </span>
      {isExpiringSoon && (
        <button
          className="btn btn-sm btn-outline-warning"
          onClick={handleManualRefresh}
          title="Làm mới phiên đăng nhập"
        >
          🔄
        </button>
      )}
    </div>
  );
};

export default TokenStatus;
