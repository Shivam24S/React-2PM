import React from 'react';
import { useSelector } from 'react-redux';
import { calculateInventoryStats, formatCurrency, formatNumber } from '../utils/calculations';

const InventoryStats = () => {
  const products = useSelector((state) => state.inventory.products);
  const stats = calculateInventoryStats(products);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
      <div className="stat-card">
        <span className="stat-label">Total Products</span>
        <div className="stat-value">{formatNumber(stats.totalProducts)}</div>
      </div>
      <div className="stat-card">
        <span className="stat-label">Total Stock</span>
        <div className="stat-value">{formatNumber(stats.totalStock)}</div>
      </div>
      <div className="stat-card">
        <span className="stat-label">Total Valuation</span>
        <div className="stat-value">{formatCurrency(stats.totalInventoryValue)}</div>
      </div>
      <div className="stat-card">
        <span className="stat-label">Low Stock Items</span>
        <div className="stat-value" style={{ color: stats.lowStockCount > 0 ? 'var(--warning)' : 'inherit' }}>
          {formatNumber(stats.lowStockCount)}
        </div>
      </div>
    </div>
  );
};

export default InventoryStats;
