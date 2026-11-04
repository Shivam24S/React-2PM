import { configureStore } from '@reduxjs/toolkit';
import inventoryReducer from '../features/inventory/inventorySlice';
import activityReducer from '../features/activity/activitySlice';
import preferencesReducer from '../features/preferences/preferencesSlice';
import counterReducer from '../features/counter/counterSlice';
import { saveToStorage, STORAGE_KEYS } from '../utils/storage';

const store = configureStore({
  reducer: {
    inventory: inventoryReducer,
    activity: activityReducer,
    preferences: preferencesReducer,
    counter: counterReducer,
  },
});

// Subscribe to store updates to persist inventory and activity state
let currentProducts = store.getState().inventory.products;
let currentActivities = store.getState().activity.activities;

store.subscribe(() => {
  const state = store.getState();

  if (state.inventory.products !== currentProducts) {
    currentProducts = state.inventory.products;
    saveToStorage(STORAGE_KEYS.PRODUCTS, currentProducts);
  }

  if (state.activity.activities !== currentActivities) {
    currentActivities = state.activity.activities;
    saveToStorage(STORAGE_KEYS.ACTIVITIES, currentActivities);
  }
});

export default store;
