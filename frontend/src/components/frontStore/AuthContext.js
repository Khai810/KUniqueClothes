import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { jwtDecode } from "jwt-decode";
import { getCustomerById, getStaffById } from "../../api/UserApi"; // Thêm getStaffById
import { refreshToken, logout as logoutAPI } from "../../api/AuthApi";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Auto refresh token function
  const handleTokenRefresh = useCallback(async () => {
    try {
      const response = await refreshToken();
      const newToken = response.data?.accessToken || response.data?.token;

      if (newToken) {
        localStorage.setItem("jwtToken", newToken);
        console.log("Token refreshed successfully");
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to refresh token:", error);
      // If refresh fails, call logout API and clear local state
      try {
        await logoutAPI();
      } catch (logoutError) {
        console.error("Error calling logout API:", logoutError);
      }
      localStorage.removeItem("jwtToken");
      setUser(null);
      alert("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại");
      return false;
    }
  }, []);

  // Check if token needs refresh (5 minutes before expiry)
  const scheduleTokenRefresh = useCallback(
    (token) => {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;
        const expiryTime = decodedToken.exp;
        const refreshTime = expiryTime - 300; // 5 minutes before expiry

        if (refreshTime > currentTime) {
          const timeUntilRefresh = (refreshTime - currentTime) * 1000;

          setTimeout(async () => {
            const refreshed = await handleTokenRefresh();
            if (refreshed) {
              const newToken = localStorage.getItem("jwtToken");
              if (newToken) {
                scheduleTokenRefresh(newToken); // Schedule next refresh
              }
            }
          }, timeUntilRefresh);

          console.log(
            `Token refresh scheduled in ${Math.round(
              timeUntilRefresh / 1000 / 60
            )} minutes`
          );
        }
      } catch (error) {
        console.error("Error scheduling token refresh:", error);
      }
    },
    [handleTokenRefresh]
  );

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("jwtToken");
      if (!token) return;

      let decodedToken;
      try {
        decodedToken = jwtDecode(token);
        // Kiểm tra hết hạn (exp là giây, Date.now() là ms)
        if (decodedToken.exp && decodedToken.exp * 1000 < Date.now()) {
          try {
            await logoutAPI();
          } catch (error) {
            console.error("Error calling logout API for expired token:", error);
          }
          localStorage.removeItem("jwtToken");
          setUser(null);
          alert("Đã hết thời gian đăng nhập, yêu cầu đăng nhập lại");
          return;
        }
      } catch (error) {
        console.error("Token không hợp lệ:", error);
        localStorage.removeItem("jwtToken");
        return;
      }

      // Schedule auto refresh token
      scheduleTokenRefresh(token);

      // Lấy scope từ token
      const scopes = decodedToken.scope || decodedToken.authorities || [];
      const hasStaffRole = Array.isArray(scopes)
        ? scopes.includes("ROLE_STAFF") || scopes.includes("ROLE_ADMIN")
        : scopes.split(" ").includes("ROLE_STAFF") ||
          scopes.split(" ").includes("ROLE_ADMIN");

      setLoading(true);

      // Fetch user theo role
      const fetchUserAPI = hasStaffRole ? getStaffById : getCustomerById;

      fetchUserAPI(decodedToken.sub)
        .then((res) => {
          const userData = res.data.data;
          userData.isStaff = hasStaffRole;
          setUser(res.data.data);
          console.log("User data loaded:", res.data.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Lỗi khi lấy user:", err);
          if (err.response?.status === 401) {
            localStorage.removeItem("jwtToken");
          }
          setLoading(false);
        });
    };

    initializeAuth();
  }, [scheduleTokenRefresh]);

  const logout = async () => {
    try {
      // Gọi API logout để invalid token ở server
      await logoutAPI();
      console.log("Logout API called successfully");
    } catch (error) {
      console.error("Error calling logout API:", error);
      // Vẫn tiếp tục logout locally ngay cả khi API thất bại
    } finally {
      // Luôn xóa token local và reset user state
      localStorage.removeItem("jwtToken");
      setUser(null);
    }
  };

  const manualRefreshToken = async () => {
    return await handleTokenRefresh();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        logout,
        setUser,
        refreshToken: manualRefreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
