import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderAPI } from '../../api/services';
import toast from 'react-hot-toast';

// ── Thunks ───────────────────────────────────────────────────────────────────

export const placeOrder = createAsyncThunk(
  'order/place',
  async (data, { rejectWithValue }) => {
    try {
      const res = await orderAPI.placeOrder(data);
      toast.success('Order placed successfully! 🎉');
      return res.data.data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to place order';
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  'order/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      const res = await orderAPI.getMyOrders();
      return res.data.data || [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load orders');
    }
  }
);

export const fetchOrder = createAsyncThunk(
  'order/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const res = await orderAPI.getOrder(id);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Order not found');
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    orders: [],
    current: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentOrder(state) {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOrder.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCurrentOrder } = orderSlice.actions;
export default orderSlice.reducer;
