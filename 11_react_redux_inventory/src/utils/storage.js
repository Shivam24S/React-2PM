// LocalStorage Persistence Utility with Safe Parsing and Error Handling

export const STORAGE_KEYS = {
  PRODUCTS: 'inventory_app_products_v2',
  ACTIVITIES: 'inventory_app_activities_v2',
  THEME: 'inventory_app_theme',
  VIEW_MODE: 'inventory_app_view_mode',
};

/**
 * Safely load parsed JSON from localStorage
 * @param {string} key - localStorage key
 * @param {any} fallback - fallback value if not found or corrupted
 * @returns {any}
 */
export const loadFromStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return parsed;
  } catch (err) {
    console.warn(`Error loading localStorage key "${key}":`, err);
    return fallback;
  }
};

/**
 * Safely save data to localStorage
 * @param {string} key - localStorage key
 * @param {any} data - data to store
 */
export const saveToStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error saving to localStorage key "${key}":`, err);
  }
};

/**
 * Remove an item from localStorage
 * @param {string} key - localStorage key
 */
export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.error(`Error removing localStorage key "${key}":`, err);
  }
};
