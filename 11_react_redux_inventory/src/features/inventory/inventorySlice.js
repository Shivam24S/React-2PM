import { createSlice } from '@reduxjs/toolkit';
import { loadFromStorage, STORAGE_KEYS } from '../../utils/storage';

export const initialSampleProducts = [
  {
    id: 1,
    name: 'phone',
    sku: 'SKU-PHON-001',
    qty: 1,
    price: 50000,
    purchasePrice: 50000,
    sellingPrice: 59999,
    category: 'electronics',
    supplier: 'Apex Telecom Supplies',
    minStock: 5,
    description: 'Flagship 5G smartphone with 120Hz AMOLED display and AI camera.',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&auto=format&fit=crop&q=80',
    isFavorite: true,
    createdAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
  },
  {
    id: 2,
    name: 'laptop',
    sku: 'SKU-LAPT-002',
    qty: 2,
    price: 75000,
    purchasePrice: 75000,
    sellingPrice: 89999,
    category: 'electronics',
    supplier: 'NexGen Computing Ltd',
    minStock: 4,
    description: '15.6-inch ultrabook featuring M-series processor, 16GB RAM, 512GB SSD.',
    imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=300&auto=format&fit=crop&q=80',
    isFavorite: false,
    createdAt: new Date(Date.now() - 3600000 * 24 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
  },
  {
    id: 3,
    name: 'headphones',
    sku: 'SKU-HEAD-003',
    qty: 3,
    price: 3000,
    purchasePrice: 3000,
    sellingPrice: 4499,
    category: 'electronics',
    supplier: 'Acoustic Sound Labs',
    minStock: 6,
    description: 'Active Noise Cancelling over-ear wireless Bluetooth headphones.',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80',
    isFavorite: true,
    createdAt: new Date(Date.now() - 3600000 * 24 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
  },
  {
    id: 4,
    name: 'backpack',
    sku: 'SKU-BACK-004',
    qty: 1,
    price: 2500,
    purchasePrice: 2500,
    sellingPrice: 3899,
    category: 'fashion',
    supplier: 'Urban Outfitters Co',
    minStock: 5,
    description: 'Water-resistant travel & laptop commuter backpack with ergonomic straps.',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&auto=format&fit=crop&q=80',
    isFavorite: false,
    createdAt: new Date(Date.now() - 3600000 * 24 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
  },
  {
    id: 5,
    name: 'watch',
    sku: 'SKU-WATC-005',
    qty: 2,
    price: 5000,
    purchasePrice: 5000,
    sellingPrice: 7999,
    category: 'accessories',
    supplier: 'TimeCraft Horology',
    minStock: 3,
    description: 'Minimalist stainless steel water-resistant hybrid quartz wristwatch.',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=80',
    isFavorite: true,
    createdAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24 * 5).toISOString(),
  },
  {
    id: 6,
    name: 'mechanical keyboard',
    sku: 'SKU-KEYB-006',
    qty: 12,
    price: 4500,
    purchasePrice: 4500,
    sellingPrice: 6500,
    category: 'electronics',
    supplier: 'NexGen Computing Ltd',
    minStock: 5,
    description: 'RGB mechanical keyboard with hot-swappable tactile brown switches.',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=300&auto=format&fit=crop&q=80',
    isFavorite: false,
    createdAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 7,
    name: 'wireless mouse',
    sku: 'SKU-MOUS-007',
    qty: 18,
    price: 1500,
    purchasePrice: 1500,
    sellingPrice: 2499,
    category: 'electronics',
    supplier: 'Apex Telecom Supplies',
    minStock: 8,
    description: 'Ergonomic multi-device wireless mouse with rechargeable battery.',
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&auto=format&fit=crop&q=80',
    isFavorite: false,
    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 8,
    name: 'leather wallet',
    sku: 'SKU-WALL-008',
    qty: 0,
    price: 1200,
    purchasePrice: 1200,
    sellingPrice: 2200,
    category: 'accessories',
    supplier: 'Urban Outfitters Co',
    minStock: 5,
    description: 'Genuine slim bifold leather wallet with RFID blocking layer.',
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=300&auto=format&fit=crop&q=80',
    isFavorite: false,
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const getInitialProducts = () => {
  const saved = loadFromStorage(STORAGE_KEYS.PRODUCTS, null);
  if (Array.isArray(saved) && saved.length > 0) {
    // Ensure all products have normalized fields
    return saved.map((p) => ({
      ...p,
      price: Number(p.price !== undefined ? p.price : p.purchasePrice) || 0,
      purchasePrice: Number(p.purchasePrice !== undefined ? p.purchasePrice : p.price) || 0,
      sellingPrice: Number(p.sellingPrice !== undefined ? p.sellingPrice : (p.price || 0) * 1.25) || 0,
      qty: Math.max(0, Number(p.qty) || 0),
      minStock: Number(p.minStock) || 5,
      isFavorite: Boolean(p.isFavorite),
      sku: p.sku || `SKU-${String(p.name).substring(0, 4).toUpperCase()}-${p.id}`,
      supplier: p.supplier || 'General Supplier',
      description: p.description || '',
    }));
  }
  return initialSampleProducts;
};

const initialState = {
  products: getInitialProducts(),
  editVal: null,
  selectedProductIds: [],
  selectedDetailProduct: null,
};

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    // Preserves existing action: add
    add: (state, action) => {
      const payload = action.payload;
      const purchasePrice = Number(payload.purchasePrice !== undefined ? payload.purchasePrice : payload.price) || 0;
      const sellingPrice = Number(payload.sellingPrice !== undefined && payload.sellingPrice !== '' ? payload.sellingPrice : purchasePrice * 1.25) || 0;
      const qty = Math.max(0, Number(payload.qty) || 0);
      const minStock = Number(payload.minStock) || 5;

      const newId = payload.id || Date.now();
      const sku = payload.sku && payload.sku.trim()
        ? payload.sku.trim().toUpperCase()
        : `SKU-${String(payload.name).substring(0, 4).toUpperCase()}-${newId}`;

      const newProduct = {
        id: newId,
        name: payload.name.trim(),
        qty,
        price: purchasePrice, // backward compatibility
        purchasePrice,
        sellingPrice,
        category: (payload.category || 'General').trim(),
        sku,
        supplier: (payload.supplier || 'General Supplier').trim(),
        minStock,
        description: (payload.description || '').trim(),
        imageUrl: payload.imageUrl || '',
        isFavorite: Boolean(payload.isFavorite),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      state.products.unshift(newProduct);
    },

    // Preserves existing action: deleteProduct
    deleteProduct: (state, action) => {
      const index = state.products.findIndex((l) => l.id === action.payload);
      if (index !== -1) {
        state.products.splice(index, 1);
      }
      // If deleted product was selected or in editVal
      state.selectedProductIds = state.selectedProductIds.filter((id) => id !== action.payload);
      if (state.editVal && state.editVal.id === action.payload) {
        state.editVal = null;
      }
      if (state.selectedDetailProduct && state.selectedDetailProduct.id === action.payload) {
        state.selectedDetailProduct = null;
      }
    },

    // Preserves existing action: setEditValue
    setEditValue: (state, action) => {
      state.editVal = state.products.find((p) => p.id === action.payload) || null;
    },

    clearEditValue: (state) => {
      state.editVal = null;
    },

    // Preserves existing action: updateProduct
    updateProduct: (state, action) => {
      const targetId = action.payload.id || (state.editVal ? state.editVal.id : null);
      if (!targetId) return;

      const index = state.products.findIndex((l) => l.id === targetId);

      if (index !== -1) {
        const existing = state.products[index];
        const purchasePrice = Number(
          action.payload.purchasePrice !== undefined
            ? action.payload.purchasePrice
            : action.payload.price !== undefined
              ? action.payload.price
              : existing.purchasePrice
        ) || 0;

        const sellingPrice = Number(
          action.payload.sellingPrice !== undefined
            ? action.payload.sellingPrice
            : existing.sellingPrice
        ) || 0;

        const qty = Number(action.payload.qty !== undefined ? action.payload.qty : existing.qty);
        const minStock = Number(action.payload.minStock !== undefined ? action.payload.minStock : existing.minStock) || 5;

        state.products[index] = {
          ...existing,
          ...action.payload,
          id: existing.id, // Preserve original ID!
          name: action.payload.name ? action.payload.name.trim() : existing.name,
          category: action.payload.category ? action.payload.category.trim() : existing.category,
          sku: action.payload.sku ? action.payload.sku.trim().toUpperCase() : existing.sku,
          supplier: action.payload.supplier ? action.payload.supplier.trim() : existing.supplier,
          description: action.payload.description !== undefined ? action.payload.description.trim() : existing.description,
          imageUrl: action.payload.imageUrl !== undefined ? action.payload.imageUrl : existing.imageUrl,
          qty: Math.max(0, qty),
          price: purchasePrice, // backward compatibility
          purchasePrice,
          sellingPrice,
          minStock,
          createdAt: existing.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        if (state.editVal && state.editVal.id === targetId) {
          state.editVal = null;
        }

        if (state.selectedDetailProduct && state.selectedDetailProduct.id === targetId) {
          state.selectedDetailProduct = state.products[index];
        }
      }
    },

    // Stock management operation
    adjustStock: (state, action) => {
      const { id, operation, amount } = action.payload;
      const product = state.products.find((p) => p.id === id);
      if (!product) return;

      const numAmount = Number(amount) || 0;
      let newQty = product.qty;

      if (operation === 'add') {
        newQty = product.qty + numAmount;
      } else if (operation === 'remove') {
        newQty = Math.max(0, product.qty - numAmount);
      } else if (operation === 'set') {
        newQty = Math.max(0, numAmount);
      }

      product.qty = Math.floor(newQty);
      product.updatedAt = new Date().toISOString();

      if (state.selectedDetailProduct && state.selectedDetailProduct.id === id) {
        state.selectedDetailProduct = { ...product };
      }
    },

    // Toggle favorite
    toggleFavorite: (state, action) => {
      const product = state.products.find((p) => p.id === action.payload);
      if (product) {
        product.isFavorite = !product.isFavorite;
        product.updatedAt = new Date().toISOString();

        if (state.selectedDetailProduct && state.selectedDetailProduct.id === action.payload) {
          state.selectedDetailProduct = { ...product };
        }
      }
    },

    // Bulk selection controls
    toggleSelectProduct: (state, action) => {
      const id = action.payload;
      if (state.selectedProductIds.includes(id)) {
        state.selectedProductIds = state.selectedProductIds.filter((pId) => pId !== id);
      } else {
        state.selectedProductIds.push(id);
      }
    },

    selectAllProducts: (state, action) => {
      // action.payload is an array of IDs to select, or empty array
      state.selectedProductIds = action.payload;
    },

    clearSelection: (state) => {
      state.selectedProductIds = [];
    },

    bulkDelete: (state) => {
      const idsToDelete = new Set(state.selectedProductIds);
      state.products = state.products.filter((p) => !idsToDelete.has(p.id));
      state.selectedProductIds = [];
      if (state.editVal && idsToDelete.has(state.editVal.id)) {
        state.editVal = null;
      }
      if (state.selectedDetailProduct && idsToDelete.has(state.selectedDetailProduct.id)) {
        state.selectedDetailProduct = null;
      }
    },

    bulkUpdateCategory: (state, action) => {
      const newCategory = (action.payload || '').trim();
      if (!newCategory) return;

      const idsToUpdate = new Set(state.selectedProductIds);
      state.products.forEach((p) => {
        if (idsToUpdate.has(p.id)) {
          p.category = newCategory;
          p.updatedAt = new Date().toISOString();
        }
      });
      state.selectedProductIds = [];
    },

    // Import products
    importProducts: (state, action) => {
      const { products, mode = 'append' } = action.payload;
      if (mode === 'replace') {
        state.products = products;
      } else {
        // Append mode: avoid duplicate IDs
        const existingIds = new Set(state.products.map((p) => String(p.id)));
        const newItems = products.map((item, idx) => {
          if (existingIds.has(String(item.id))) {
            return {
              ...item,
              id: Date.now() + idx + Math.floor(Math.random() * 1000),
            };
          }
          return item;
        });
        state.products = [...newItems, ...state.products];
      }
      state.selectedProductIds = [];
    },

    // Detail product selection
    setSelectedDetailProduct: (state, action) => {
      state.selectedDetailProduct = state.products.find((p) => p.id === action.payload) || null;
    },

    clearSelectedDetailProduct: (state) => {
      state.selectedDetailProduct = null;
    },

    // Reset to initial sample data
    resetToInitialData: (state) => {
      state.products = initialSampleProducts;
      state.editVal = null;
      state.selectedProductIds = [];
      state.selectedDetailProduct = null;
    },
  },
});

export const {
  add,
  deleteProduct,
  setEditValue,
  clearEditValue,
  updateProduct,
  adjustStock,
  toggleFavorite,
  toggleSelectProduct,
  selectAllProducts,
  clearSelection,
  bulkDelete,
  bulkUpdateCategory,
  importProducts,
  setSelectedDetailProduct,
  clearSelectedDetailProduct,
  resetToInitialData,
} = inventorySlice.actions;

export default inventorySlice.reducer;
