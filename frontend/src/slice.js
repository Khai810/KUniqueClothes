import { createSlice } from "@reduxjs/toolkit";

const initialState: any[] = []; // hoặc tốt hơn: ProductCartItem[] nếu bạn có type

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { id, selectedSize } = action.payload;
      // Tìm sản phẩm cùng id và size
      const existing = state.find(
        (item) => item.id === id && item.selectedSize === selectedSize
      );
      if (existing) {
        existing.quantity += action.payload.quantity || 1;
      } else {
        state.push({
          ...action.payload,
          quantity: action.payload.quantity || 1,
        });
      }
    },
    removeFromCart: (state, action) => {
      const { id, selectedSize } = action.payload;
      return state.filter(
        (item) => !(item.id === id && item.selectedSize === selectedSize)
      );
    },
    updateQuantity: (state, action) => {
      const { id, selectedSize, quantity } = action.payload;
      const item = state.find(
        (item) => item.id === id && item.selectedSize === selectedSize
      );
      if (item && quantity > 0) {
        item.quantity = quantity;
      }
    },
    clearCart: () => {
      return [];
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
