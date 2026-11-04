import React from 'react';
import { useSelector } from 'react-redux';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { PieChart as PieIcon, BarChart3, Activity } from 'lucide-react';
import { calculateInventoryStats, formatCurrency } from '../../utils/calculations';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6'];

const CustomTooltip = ({ active, payload, label, isCurrency }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          padding: '8px 12px',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          boxShadow: 'var(--shadow-md)',
          fontSize: '12px',
        }}
      >
        <p style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>
          {label || data.name}
        </p>
        <p style={{ color: 'var(--primary-600)', margin: 0, fontWeight: 600 }}>
          {data.name ? `${data.name}: ` : ''}
          {isCurrency ? formatCurrency(data.value) : `${data.value} units`}
        </p>
      </div>
    );
  }
  return null;
};

const InventoryCharts = () => {
  const products = useSelector((state) => state.inventory.products);
  const theme = useSelector((state) => state.preferences.theme);

  const stats = calculateInventoryStats(products);

  // Top products by stock quantity (up to top 6)
  const topStockProducts = [...products]
    .sort((a, b) => (Number(b.qty) || 0) - (Number(a.qty) || 0))
    .slice(0, 6)
    .map((p) => ({
      name: p.name.length > 12 ? `${p.name.substring(0, 10)}…` : p.name,
      fullName: p.name,
      qty: Number(p.qty) || 0,
    }));

  const axisStroke = theme === 'dark' ? '#6b7280' : '#94a3b8';

  return (
    <div className="charts-grid">
      {/* 1. Category Distribution (Pie / Donut) */}
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <h4 className="chart-title">
              <PieIcon size={18} /> Inventory Distribution by Category
            </h4>
            <span className="chart-subtitle">Products and volume per category</span>
          </div>
        </div>
        <div className="chart-body">
          {stats.categoryBreakdown.length === 0 ? (
            <div className="chart-empty">No category data available</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categoryBreakdown}
                  dataKey="productCount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {stats.categoryBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            padding: '8px 12px',
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px',
                            fontSize: '12px',
                            boxShadow: 'var(--shadow-md)',
                          }}
                        >
                          <p style={{ fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                            {d.name}
                          </p>
                          <p style={{ color: 'var(--text-secondary)', margin: '2px 0 0' }}>
                            Products: <strong>{d.productCount}</strong> ({d.totalQty} units)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ fontSize: '11px', color: 'var(--text-secondary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. Stock Quantity by Product (Bar Chart) */}
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <h4 className="chart-title">
              <BarChart3 size={18} /> Stock Quantity by Product
            </h4>
            <span className="chart-subtitle">Top stocked items in inventory</span>
          </div>
        </div>
        <div className="chart-body">
          {topStockProducts.length === 0 ? (
            <div className="chart-empty">No product data available</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStockProducts} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis
                  dataKey="name"
                  stroke={axisStroke}
                  fontSize={11}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis stroke={axisStroke} fontSize={11} allowDecimals={false} />
                <Tooltip content={<CustomTooltip isCurrency={false} />} />
                <Bar dataKey="qty" name="Units in Stock" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 3. Inventory Value by Category (Bar Chart) */}
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <h4 className="chart-title">
              <BarChart3 size={18} /> Inventory Value by Category
            </h4>
            <span className="chart-subtitle">Capital allocated across categories</span>
          </div>
        </div>
        <div className="chart-body">
          {stats.categoryBreakdown.length === 0 ? (
            <div className="chart-empty">No category valuation available</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categoryBreakdown} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <XAxis
                  dataKey="name"
                  stroke={axisStroke}
                  fontSize={11}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  stroke={axisStroke}
                  fontSize={11}
                  tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip isCurrency={true} />} />
                <Bar dataKey="valuation" name="Category Valuation" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 4. Stock Health Distribution */}
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <h4 className="chart-title">
              <Activity size={18} /> Stock Health Overview
            </h4>
            <span className="chart-subtitle">Healthy vs. low vs. out-of-stock ratios</span>
          </div>
        </div>
        <div className="chart-body">
          {products.length === 0 ? (
            <div className="chart-empty">No products to evaluate</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.stockHealthData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={35}
                  paddingAngle={4}
                >
                  {stats.stockHealthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip isCurrency={false} />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ fontSize: '11px', color: 'var(--text-secondary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryCharts;
