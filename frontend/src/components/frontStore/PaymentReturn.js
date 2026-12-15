import { useEffect, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { getOrderStatus } from "../../api/OrderApi";

function getQueryParams(search) {
  return Object.fromEntries(new URLSearchParams(search));
}

export default function PaymentReturn() {
  const location = useLocation();
  const history = useHistory();
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const params = getQueryParams(location.search);
    const { vnp_TxnRef, vnp_ResponseCode, vnp_TransactionStatus } = params;

    if (vnp_ResponseCode !== "00" || vnp_TransactionStatus !== "00") {
      history.push("/payment-failed", { state: { reason: vnp_ResponseCode } });
      return;
    }

    const checkStatus = async () => {
      try {
        const res = await getOrderStatus(vnp_TxnRef);
        if (res.data.data === "PAID" || res.data.data === "PREPARING") {
          history.push("/thank-you", { orderId: vnp_TxnRef });
        } else if (retryCount < 3) {
          setTimeout(() => setRetryCount((r) => r + 1), 5000);
        } else {
          history.push("/payment-failed", { state: { reason: "TIMEOUT" } });
        }
      } catch (err) {
        history.push("/payment-failed", { state: { reason: "ERROR" } });
      }
    };

    checkStatus();
  }, [retryCount, location, history]);

  return <div>🔄 Đang xác nhận giao dịch...</div>;
}
