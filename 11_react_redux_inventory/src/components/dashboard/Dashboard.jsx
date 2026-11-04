import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Plus,
  ArrowRight,
  AlertTriangle,
  Clock,
  Sparkles,
  Download,
} from 'lucide-react';
import StatsCards from './StatsCards';
import InventoryCharts from './InventoryCharts';
import Button from '../common/Button';
import { StockBadge } from '../common/Badge';
import {
  calculateInventoryStats,
  formatCurrency,
} from '../../utils/calculations';
import { setSelectedDetailProduct } from '../../features/inventory/inventorySlice';

const Dashboard = ({
  onOpenAddModal,
  onOpenStockModal,
  onOpenExportModal,
  onNavigateToInventory,
  onFilterLowStock,
}) => {
  const products = useSelector((state) => state.inventory.products);
  const dispatch = useDispatch();

  const stats = calculateInventoryStats(products);

  // Recently added products (sort by createdAt or id descending)
  const recentProducts = [...products]
    .sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : Number(a.id);
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : Number(b.id);
      return timeB - timeA;
    })
    .slice(0, 5);

  const hasAlerts = stats.lowStockCount > 0 || stats.outOfStockCount > 0;

  return (
    <div className="dashboard-container">
      {/* Hero Banner */}
      <div className="dashboard-hero">
        <div className="hero-left">
          <h1>
            Inventory Control Center <Sparkles size={20} style={{ display: 'inline', color: '#f59e0b' }} />
          </h1>
          <p>
            Real-time tracking of product inventories, stock movements, margins, and warehouse valuations.
          </p>
        </div>

        <div className="hero-actions">
          <Button
            variant="outline"
            icon={<Download size={16} />}
            onClick={onOpenExportModal}
          >
            Export
          </Button>

          <Button
            variant="secondary"
            onClick={onOpenStockModal}
          >
            Adjust Stock
          </Button>

          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={onOpenAddModal}
          >
            Add Product
          </Button>
        </div>
      </div>

      {/* Low Stock Warning Banner */}
      {hasAlerts && (
        <div className="alert-banner alert-banner-warning">
          <div className="alert-content">
            <AlertTriangle size={20} />
            <div>
              <span className="alert-title">Stock Attention Required: </span>
              <span>
                {stats.outOfStockCount > 0 && `${stats.outOfStockCount} items are out of stock. `}
                {stats.lowStockCount > 0 && `${stats.lowStockCount} items have reached minimum threshold.`}
              </span>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              onFilterLowStock();
              onNavigateToInventory();
            }}
          >
            Review & Restock <ArrowRight size={14} />
          </Button>
        </div>
      )}

      {/* 6 Core Stat Cards + Valuation */}
      <StatsCards onFilterStockStatus={(status) => {
        onFilterLowStock(status);
        onNavigateToInventory();
      }} />

      {/* Visual Analytics Charts */}
      <InventoryCharts />

      {/* Recently Added Products Section */}
      <div className="recent-products-section">
        <div className="recent-products-header">
          <div>
            <h3 className="chart-title">
              <Clock size={18} /> Recently Added Products
            </h3>
            <span className="chart-subtitle">Latest items registered into inventory</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconRight={<ArrowRight size={14} />}
            onClick={onNavigateToInventory}
          >
            View All ({products.length})
          </Button>
        </div>

        {recentProducts.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>
            <p>No products in inventory yet.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Stock Qty</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentProducts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="product-cell">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="product-thumb"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="product-thumb-fallback">
                            {p.name.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="product-info-cell">
                          <span
                            className="product-name-link"
                            onClick={() => dispatch(setSelectedDetailProduct(p.id))}
                          >
                            {p.name}
                          </span>
                          <span className="product-sku-code">{p.supplier || 'Standard'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="product-sku-code">{p.sku || `SKU-${p.id}`}</span>
                    </td>
                    <td>
                      <span className="badge badge-category">{p.category}</span>
                    </td>
                    <td>
                      <strong>{p.qty}</strong> units
                    </td>
                    <td>
                      {formatCurrency(p.purchasePrice !== undefined ? p.purchasePrice : p.price)}
                    </td>
                    <td>
                      <StockBadge product={p} />
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => dispatch(setSelectedDetailProduct(p.id))}
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
