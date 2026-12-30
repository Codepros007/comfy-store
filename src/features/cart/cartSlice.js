import { createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";

const defaultState = {
  cartItems: [],
  numItemsInCart: 0,
  cartTotal: 0,
  shipping: 500,
  tax: 0,
  orderTotal: 0,
};

const getCartFromLocalStorage = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("cart"));
    if (!saved || !Array.isArray(saved.cartItems)) return defaultState;

    const cartItems = saved.cartItems.filter(
      (i) =>
        Number.isFinite(Number(i.price)) && Number.isFinite(Number(i.amount)),
    );
    const numItemsInCart = cartItems.reduce(
      (sum, i) => sum + Number(i.amount),
      0,
    );
    const cartTotal = cartItems.reduce(
      (sum, i) => sum + Number(i.price) * Number(i.amount),
      0,
    );
    const shipping = Number.isFinite(Number(saved.shipping))
      ? Number(saved.shipping)
      : defaultState.shipping;
    const tax = Math.round(0.1 * cartTotal);
    const orderTotal = cartTotal + (cartItems.length > 0 ? shipping : 0) + tax;

    return { cartItems, numItemsInCart, cartTotal, shipping, tax, orderTotal };
  } catch {
    return defaultState;
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: getCartFromLocalStorage(),
  reducers: {
    addItem: (state, action) => {
      const { product } = action.payload;
      const price = Number(product.price);
      const amount = Number(product.amount);

      if (!Number.isFinite(price) || !Number.isFinite(amount)) {
        console.error("addItem: invalid price or amount", product);
        return;
      }

      const item = state.cartItems.find((i) => i.cartID === product.cartID);
      if (item) {
        item.amount += amount;
      } else {
        state.cartItems.push({ ...product, price, amount });
      }
      cartSlice.caseReducers.calculateTotals(state);
      toast.success("Item added to cart");
    },
    clearCart: () => {
      localStorage.setItem("cart", JSON.stringify(defaultState));
      return defaultState;
    },
    removeItem: (state, action) => {
      const { cartID } = action.payload;
      const exists = state.cartItems.some((i) => i.cartID === cartID);
      if (!exists) return;

      state.cartItems = state.cartItems.filter((i) => i.cartID !== cartID);
      cartSlice.caseReducers.calculateTotals(state);
      toast.error("Item removed from cart");
    },
    editItem: (state, action) => {
      const { cartID } = action.payload;
      const amount = Number(action.payload.amount);
      const item = state.cartItems.find((i) => i.cartID === cartID);
      if (!item || !Number.isFinite(amount)) return;

      item.amount = amount;
      cartSlice.caseReducers.calculateTotals(state);
      toast.success("Cart updated");
    },
    calculateTotals: (state) => {
      state.numItemsInCart = state.cartItems.reduce(
        (sum, i) => sum + Number(i.amount),
        0,
      );
      state.cartTotal = state.cartItems.reduce(
        (sum, i) => sum + Number(i.price) * Number(i.amount),
        0,
      );
      state.tax = Math.round(0.1 * state.cartTotal);
      const shipping = state.cartItems.length > 0 ? state.shipping : 0;
      state.orderTotal = state.cartTotal + shipping + state.tax;
      localStorage.setItem("cart", JSON.stringify(state));
    },
  },
});

export const { addItem, clearCart, removeItem, editItem } = cartSlice.actions;

export default cartSlice.reducer;
