import React, { useEffect, useState } from "react";

const ErrorToast = ({ error, onClose }) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  if (!visible || !error) return null;
  return (
    <div
      className="position-fixed bg-danger text-white p-3 rounded shadow mt-5 text-center"
      style={{
        top: "20px",
        right: "20px",
        zIndex: 9999,
        minWidth: "300px",
        animation: "slideIn 0.3s ease-out",
      }}
    >
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <strong>Lỗi!</strong>
          <div>{error}</div>
        </div>
        <button
          type="button"
          className="btn-close btn-close-white"
          onClick={() => {
            setVisible(false);
            onClose();
          }}
        ></button>
      </div>
    </div>
  );
};

export default ErrorToast;
