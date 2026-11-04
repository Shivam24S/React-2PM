import { createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

const initialSampleActivities = [
  {
    id: 'ACT-101',
    productId: 1,
    productName: 'phone',
    type: 'Product Added',
    prevQty: 0,
    newQty: 1,
    change: '+1',
    timestamp: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    description: 'Initial stock entry for phone',
  },
  {
    id: 'ACT-102',
    productId: 2,
    productName: 'laptop',
    type: 'Product Added',
    prevQty: 0,
    newQty: 2,
    change: '+2',
    timestamp: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    description: 'Received initial shipment of laptops',
  },
  {
    id: 'ACT-103',
    productId: 3,
    productName: 'headphones',
    type: 'Stock Increased',
    prevQty: 1,
    newQty: 3,
    change: '+2',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
    description: 'Restocked 2 units of headphones from TechSupply',
  },
];

const getInitialActivities = () => {
  const saved = loadFromStorage(STORAGE_KEYS.ACTIVITIES, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  return initialSampleActivities;
};

const initialState = {
  activities: getInitialActivities(),
  searchQuery: '',
  selectedType: 'ALL',
};

const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    logActivity: (state, action) => {
      const {
        productId = null,
        productName = 'Product',
        type = 'Stock Adjusted',
        prevQty = null,
        newQty = null,
        change = null,
        description = '',
      } = action.payload;

      const newActivity = {
        id: `ACT-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        productId,
        productName,
        type,
        prevQty,
        newQty,
        change,
        timestamp: new Date().toISOString(),
        description,
      };

      state.activities.unshift(newActivity);
    },
    clearActivities: (state) => {
      state.activities = [];
    },
    setActivitySearch: (state, action) => {
      state.searchQuery = action.payload;
    },
    setActivityTypeFilter: (state, action) => {
      state.selectedType = action.payload;
    },
  },
});

export const {
  logActivity,
  clearActivities,
  setActivitySearch,
  setActivityTypeFilter,
} = activitySlice.actions;

export default activitySlice.reducer;
