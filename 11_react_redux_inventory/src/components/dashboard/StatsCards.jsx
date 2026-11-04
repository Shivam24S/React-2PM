import React from 'react';
import { useSelector } from 'react-redux';
import {
  Package,
  Boxes,
  IndianRupee,
  AlertTriangle,
  AlertOctagon,
  FolderTree,
  TrendingUp,
  Coins,
} from 'lucide-react';
import StatCard from '../common/StatCard';
import {
  calculateInventoryStats,
  formatCurrency,
  formatNumber,
} from '../../utils/calculations';

const StatsCards = ({ onFilterStockStatus }) => {
  const products = useSelector((state) => state.inventory.products);

  const stats = calculateInventoryStats(products);

  return (
    <>
      <div className="stats-grid">
        {/* 1. Total Products */}
        <StatCard
          title="Total Products"
          value={formatNumber(stats.totalProducts)}
          icon={<Package size={20} />}
          iconVariant="primary"
          footerText="Unique items registered"
          pillText="Catalog"
          pillVariant="neutral"
        />

        {/* 2. Total Stock Quantity */}
        <StatCard
          title="Total Stock"
          value={formatNumber(stats.totalStock)}
          icon={<Boxes size={20} />}
          iconVariant="info"
          footerText="Units available in warehouse"
          pillText="In Warehouse"
          pillVariant="neutral"
        />

        {/* 3. Total Inventory Value */}
        <StatCard
          title="Inventory Value"
          value={formatCurrency(stats.totalInventoryValue)}
          icon={<IndianRupee size={20} />}
          iconVariant="primary"
          footerText="Cost valuation (Qty × Cost)"
          pillText="Asset Cost"
          pillVariant="neutral"
        />

        {/* 4. Low Stock Products */}
        <StatCard
          title="Low Stock"
          value={formatNumber(stats.lowStockCount)}
          icon={<AlertTriangle size={20} />}
          iconVariant="warning"
          footerText="Below min stock threshold"
          pillText={stats.lowStockCount > 0 ? "Needs Reorder" : "Healthy"}
          pillVariant={stats.lowStockCount > 0 ? "warning" : "success"}
          onClick={() => onFilterStockStatus && onFilterStockStatus('LOW_STOCK')}
        />

        {/* 5. Out of Stock Products */}
        <StatCard
          title="Out of Stock"
          value={formatNumber(stats.outOfStockCount)}
          icon={<AlertOctagon size={20} />}
          iconVariant="danger"
          footerText="Zero quantity items"
          pillText={stats.outOfStockCount > 0 ? "Urgent Action" : "None"}
          pillVariant={stats.outOfStockCount > 0 ? "danger" : "success"}
          onClick={() => onFilterStockStatus && onFilterStockStatus('OUT_OF_STOCK')}
        />

        {/* 6. Total Categories */}
        <StatCard
          title="Total Categories"
          value={formatNumber(stats.totalCategories)}
          icon={<FolderTree size={20} />}
          iconVariant="info"
          footerText="Active product classifications"
          pillText="Organized"
          pillVariant="neutral"
        />
      </div>

      {/* Extra Financial Overview Cards */}
      <div className="valuation-highlight-grid" style={{ marginTop: '0.25rem' }}>
        <div className="valuation-card valuation-card-primary">
          <div>
            <span className="stat-label">Potential Selling Value</span>
            <div className="stat-value" style={{ color: 'var(--primary-600)', marginTop: '4px' }}>
              {formatCurrency(stats.totalSellingValue)}
            </div>
            <p className="form-help" style={{ marginTop: '2px' }}>
              Projected gross revenue based on current selling prices
            </p>
          </div>
          <div className="stat-icon-wrapper stat-icon-primary" style={{ width: 44, height: 44 }}>
            <Coins size={22} />
          </div>
        </div>

        <div className="valuation-card">
          <div>
            <span className="stat-label">Estimated Gross Inventory Profit</span>
            <div className="stat-value" style={{ color: 'var(--success)', marginTop: '4px' }}>
              {formatCurrency(stats.estimatedGrossProfit)}
            </div>
            <p className="form-help" style={{ marginTop: '2px' }}>
              Potential margin before operational & shipping costs
            </p>
          </div>
          <div className="stat-icon-wrapper stat-icon-success" style={{ width: 44, height: 44 }}>
            <TrendingUp size={22} />
          </div>
        </div>
      </div>
    </>
  );
};

export default StatsCards;
