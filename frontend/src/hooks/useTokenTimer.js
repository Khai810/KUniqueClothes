import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

export const useTokenTimer = () => {
  const [timeLeft, setTimeLeft] = useState(null);
  const [isExpiringSoon, setIsExpiringSoon] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const token = localStorage.getItem("jwtToken");
      if (!token) {
        setTimeLeft(null);
        setIsExpiringSoon(false);
        return;
      }

      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;
        const expiryTime = decodedToken.exp;
        const timeRemaining = expiryTime - currentTime;

        if (timeRemaining <= 0) {
          setTimeLeft(0);
          setIsExpiringSoon(true);
        } else {
          setTimeLeft(timeRemaining);
          setIsExpiringSoon(timeRemaining <= 300); // 5 minutes warning (same as auto refresh)
        }
      } catch (error) {
        console.error("Error parsing token:", error);
        setTimeLeft(null);
        setIsExpiringSoon(false);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    if (!seconds || seconds <= 0) return "00:00:00";

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return {
    timeLeft,
    isExpiringSoon,
    formattedTime: formatTime(timeLeft),
  };
};
