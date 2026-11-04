import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  toggleTheme,
  setActiveTab,
} from '../../features/preferences/preferencesSlice';
import {
  Boxes,
  LayoutDashboard,
  Package,
  History,
  Hash,
  Sun,
  Moon,
  Plus,
} from 'lucide-react';
import Button from '../common/Button';

const Header = ({ onOpenAddModal }) => {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.preferences.theme);
  const activeTab = useSelector((state) => state.preferences.activeTab);
  const products = useSelector((state) => state.inventory.products);
  const activities = useSelector((state) => state.activity.activities);

  return (
    <header className="app-header">
      <div className="header-inner">
        {/* Brand Section */}
        <div
          className="brand-section"
          style={{ cursor: 'pointer' }}
          onClick={() => dispatch(setActiveTab('dashboard'))}
        >
          <div className="brand-logo-icon">
            <Boxes size={22} />
          </div>
          <div className="brand-details">
            <div className="brand-title">
              <span>StockMaster</span>
              <span className="brand-badge">SaaS</span>
            </div>
            <span className="brand-subtitle">Redux Inventory Control</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="header-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => dispatch(setActiveTab('dashboard'))}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => dispatch(setActiveTab('inventory'))}
          >
            <Package size={16} />
            <span>Inventory ({products.length})</span>
          </button>

          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => dispatch(setActiveTab('activity'))}
          >
            <History size={16} />
            <span>Activity Log ({activities.length})</span>
          </button>

          <button
            type="button"
            className={`nav-tab-btn ${activeTab === 'counter' ? 'active' : ''}`}
            onClick={() => dispatch(setActiveTab('counter'))}
          >
            <Hash size={16} />
            <span>Counter Demo</span>
          </button>
        </nav>

        {/* Header Right Actions */}
        <div className="header-actions">
          {/* Theme Toggle */}
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={() => dispatch(toggleTheme())}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} />}
          </button>

          {/* Quick Add Product Button */}
          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={15} />}
            onClick={onOpenAddModal}
          >
            New Product
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
