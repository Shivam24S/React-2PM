// Export Utilities for CSV and JSON

/**
 * Clean string for CSV escaping
 * @param {any} val
 * @returns {string}
 */
const escapeCsvValue = (val) => {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
};

/**
 * Trigger file download in browser
 * @param {string} content
 * @param {string} filename
 * @param {string} type
 */
const triggerDownload = (content, filename, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Export products to CSV
 * @param {Array} products
 * @param {string} [filename]
 */
export const exportToCsv = (products, filename = 'inventory_export.csv') => {
  if (!products || products.length === 0) {
    alert('No products available to export.');
    return;
  }

  const headers = [
    'ID',
    'Name',
    'SKU',
    'Category',
    'Quantity',
    'Purchase Price',
    'Selling Price',
    'Inventory Value',
    'Supplier',
    'Min Stock Level',
    'Description',
    'Created At',
  ];

  const rows = products.map((p) => {
    const qty = Number(p.qty) || 0;
    const purchasePrice = Number(p.purchasePrice !== undefined ? p.purchasePrice : p.price) || 0;
    const sellingPrice = Number(p.sellingPrice !== undefined ? p.sellingPrice : purchasePrice * 1.2) || 0;
    const inventoryValue = qty * purchasePrice;

    return [
      escapeCsvValue(p.id),
      escapeCsvValue(p.name),
      escapeCsvValue(p.sku || ''),
      escapeCsvValue(p.category || ''),
      qty,
      purchasePrice,
      sellingPrice,
      inventoryValue,
      escapeCsvValue(p.supplier || ''),
      Number(p.minStock) || 5,
      escapeCsvValue(p.description || ''),
      escapeCsvValue(p.createdAt || new Date().toISOString()),
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  triggerDownload(csvContent, filename, 'text/csv;charset=utf-8;');
};

/**
 * Export products to JSON
 * @param {Array} products
 * @param {string} [filename]
 */
export const exportToJson = (products, filename = 'inventory_export.json') => {
  if (!products || products.length === 0) {
    alert('No products available to export.');
    return;
  }

  const exportData = {
    exportedAt: new Date().toISOString(),
    totalCount: products.length,
    products: products.map((p) => {
      const qty = Number(p.qty) || 0;
      const purchasePrice = Number(p.purchasePrice !== undefined ? p.purchasePrice : p.price) || 0;
      const sellingPrice = Number(p.sellingPrice !== undefined ? p.sellingPrice : purchasePrice * 1.2) || 0;

      return {
        id: p.id,
        name: p.name,
        sku: p.sku || `SKU-${String(p.name).substring(0, 4).toUpperCase()}-${p.id}`,
        category: p.category,
        qty,
        purchasePrice,
        price: purchasePrice, // Keep compatibility
        sellingPrice,
        minStock: Number(p.minStock) || 5,
        supplier: p.supplier || 'General Supplier',
        description: p.description || '',
        imageUrl: p.imageUrl || '',
        createdAt: p.createdAt || new Date().toISOString(),
        updatedAt: p.updatedAt || new Date().toISOString(),
      };
    }),
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  triggerDownload(jsonString, filename, 'application/json;charset=utf-8;');
};
