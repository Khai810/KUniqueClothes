import { configureStore } from '@reduxjs/toolkit';
import cartReducer from "./slice";

// Lấy cart từ localStorage nếu có, nếu lỗi thì trả về []
function getPersistedCart() {
  try {
    const data = localStorage.getItem("cart");
    if (!data) return [];
    const parsed = JSON.parse(data);
    // Đảm bảo là mảng
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

const persistedCart = getPersistedCart();

export const store = configureStore({
  reducer: { cart: cartReducer },
  preloadedState: { cart: persistedCart },
});

// Lưu cart vào localStorage mỗi khi thay đổi
store.subscribe(() => {
  localStorage.setItem("cart", JSON.stringify(store.getState().cart));
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;