// Dynamic calculations for Inventory and Dashboard metrics

/**
 * Determine stock status for a given product
 * @param {Object} product
 * @returns {'OUT_OF_STOCK' | 'LOW_STOCK' | 'IN_STOCK'}
 */
export const getStockStatus = (product) => {
  const qty = Number(product.qty) || 0;
  const minStock = Number(product.minStock) || 5;

  if (qty <= 0) return 'OUT_OF_STOCK';
  if (qty <= minStock) return 'LOW_STOCK';
  return 'IN_STOCK';
};

/**
 * Format currency numbers with clean formatting
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num);
};

/**
 * Format numbers with comma grouping
 * @param {number} num
 * @returns {string}
 */
export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(Number(num) || 0);
};

/**
 * Calculate comprehensive inventory statistics dynamically
 * @param {Array} products
 * @returns {Object}
 */
export const calculateInventoryStats = (products = []) => {
  const totalProducts = products.length;

  let totalStock = 0;
  let totalInventoryValue = 0;
  let totalSellingValue = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let healthyStockCount = 0;

  const categoriesSet = new Set();
  const categoryDataMap = {};

  products.forEach((p) => {
    const qty = Math.max(0, Number(p.qty) || 0);
    const purchasePrice = Number(p.purchasePrice !== undefined ? p.purchasePrice : p.price) || 0;
    const sellingPrice = Number(p.sellingPrice !== undefined ? p.sellingPrice : purchasePrice * 1.2) || 0;
    const minStock = Number(p.minStock) || 5;
    const cat = (p.category || 'Uncategorized').trim().toLowerCase();

    categoriesSet.add(cat);

    totalStock += qty;
    const inventoryVal = qty * purchasePrice;
    const sellingVal = qty * sellingPrice;

    totalInventoryValue += inventoryVal;
    totalSellingValue += sellingVal;

    if (qty <= 0) {
      outOfStockCount += 1;
    } else if (qty <= minStock) {
      lowStockCount += 1;
    } else {
      healthyStockCount += 1;
    }

    if (!categoryDataMap[cat]) {
      categoryDataMap[cat] = {
        name: cat.charAt(0).toUpperCase() + cat.slice(1),
        productCount: 0,
        totalQty: 0,
        valuation: 0,
        sellingValuation: 0,
      };
    }

    categoryDataMap[cat].productCount += 1;
    categoryDataMap[cat].totalQty += qty;
    categoryDataMap[cat].valuation += inventoryVal;
    categoryDataMap[cat].sellingValuation += sellingVal;
  });

  const estimatedGrossProfit = Math.max(0, totalSellingValue - totalInventoryValue);
  const totalCategories = categoriesSet.size;

  const categoryBreakdown = Object.values(categoryDataMap).sort((a, b) => b.valuation - a.valuation);

  const stockHealthData = [
    { name: 'Healthy Stock', value: healthyStockCount, color: '#10b981' },
    { name: 'Low Stock', value: lowStockCount, color: '#f59e0b' },
    { name: 'Out of Stock', value: outOfStockCount, color: '#ef4444' },
  ];

  return {
    totalProducts,
    totalStock,
    totalInventoryValue,
    totalSellingValue,
    estimatedGrossProfit,
    lowStockCount,
    outOfStockCount,
    healthyStockCount,
    totalCategories,
    categoryBreakdown,
    stockHealthData,
  };
};
