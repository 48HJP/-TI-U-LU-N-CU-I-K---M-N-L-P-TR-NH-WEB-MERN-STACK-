import { createSlice } from '@reduxjs/toolkit';

let nextToastId = 1;

const toastSlice = createSlice({
  name: 'toast',
  initialState: {
    items: [],
  },
  reducers: {
    addToast: {
      reducer(state, action) {
        state.items.push(action.payload);
      },
      prepare(message, type = 'success') {
        return {
          payload: {
            id: nextToastId++,
            message,
            type,
          },
        };
      },
    },
    removeToast(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearToasts(state) {
      state.items = [];
    },
  },
});

export const { addToast, removeToast, clearToasts } = toastSlice.actions;
export default toastSlice.reducer;
