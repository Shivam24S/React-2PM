import { createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../utils/storage';

const getInitialTheme = () => {
  const saved = loadFromStorage(STORAGE_KEYS.THEME, null);
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  // Check system preference
  if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
};

const getInitialViewMode = () => {
  return loadFromStorage(STORAGE_KEYS.VIEW_MODE, 'table');
};

const initialState = {
  theme: getInitialTheme(),
  activeTab: 'dashboard', // 'dashboard' | 'inventory' | 'activity' | 'counter'
  viewMode: getInitialViewMode(), // 'table' | 'grid'
  notifications: [],
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      saveToStorage(STORAGE_KEYS.THEME, state.theme);
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', state.theme);
      }
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      saveToStorage(STORAGE_KEYS.THEME, state.theme);
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', state.theme);
      }
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
      saveToStorage(STORAGE_KEYS.VIEW_MODE, state.viewMode);
    },
    addNotification: (state, action) => {
      const id = Date.now() + Math.random().toString(36).substring(2, 7);
      const notification = {
        id,
        type: action.payload.type || 'info', // 'success' | 'error' | 'warning' | 'info'
        message: action.payload.message || '',
        title: action.payload.title || '',
        timestamp: new Date().toISOString(),
      };
      state.notifications.push(notification);
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  setActiveTab,
  setViewMode,
  addNotification,
  removeNotification,
  clearNotifications,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
