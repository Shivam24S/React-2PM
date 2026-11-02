import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [
    {
      id: 1,
      name: "phone",
      qty: 1,
      price: 50000,
      category: "electronics",
    },
    {
      id: 2,
      name: "laptop",
      qty: 2,
      price: 75000,
      category: "electronics",
    },
    {
      id: 3,
      name: "headphones",
      qty: 3,
      price: 3000,
      category: "electronics",
    },
    {
      id: 4,
      name: "backpack",
      qty: 1,
      price: 2500,
      category: "fashion",
    },
    {
      id: 5,
      name: "watch",
      qty: 2,
      price: 5000,
      category: "accessories",
    },
  ],
  editVal: null,
};
const inventorySlice = createSlice({
  name: "inventory",
  initialState,
  reducers: {
    add: (state, action) => {
      const newProduct = {
        id: new Date().getTime(),
        ...action.payload,
      };

      state.products.push(newProduct);

      console.log("product list", [...state.products]);
    },
    deleteProduct: (state, action) => {
      console.log("delete id", action.payload);

      const index = state.products.findIndex((l) => l.id === action.payload);

      if (index !== -1) {
        state.products.splice(index, 1);
      }
    },

    setEditValue: (state, action) => {
      state.editVal = state.products.find((p) => p.id === action.payload);
    },

    updateProduct: (state, action) => {
      const index = state.products.findIndex((l) => l.id === state.editVal.id);

      if (index !== -1) {
        state.products[index] = action.payload;

        state.editVal = null;
      }
    },
  },
});

export const { add, deleteProduct, setEditValue, updateProduct } =
  inventorySlice.actions;

export default inventorySlice.reducer;
