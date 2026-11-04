import React, { useState } from 'react';
import {
  Search,
  X,
  SlidersHorizontal,
  RotateCcw,
  Star,
  LayoutGrid,
  List,
} from 'lucide-react';
import Button from '../common/Button';

const ProductFilters = ({
  filters,
  onFilterChange,
  onResetFilters,
  categories = [],
  suppliers = [],
  viewMode = 'table',
  onViewModeChange,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleTextChange = (field, value) => {
    onFilterChange({ ...filters, [field]: value });
  };

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.category !== 'ALL' ||
    filters.stockStatus !== 'ALL' ||
    filters.supplier !== 'ALL' ||
    filters.favoritesOnly ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.minQty !== '' ||
    filters.maxQty !== '';

  return (
    <div className="filter-card">
      {/* Top Filter Row: Search Bar, Category, Stock Status, Sort, View Toggle */}
      <div className="filter-row-top">
        {/* Search Input */}
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search by product name, SKU, category, or supplier..."
            value={filters.search}
            onChange={(e) => handleTextChange('search', e.target.value)}
          />
          {filters.search && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => handleTextChange('search', '')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category Dropdown */}
        <div className="filter-item">
          <select
            className="form-select"
            value={filters.category}
            onChange={(e) => handleTextChange('category', e.target.value)}
            style={{ width: 'auto', minWidth: '140px' }}
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Stock Status Dropdown */}
        <div className="filter-item">
          <select
            className="form-select"
            value={filters.stockStatus}
            onChange={(e) => handleTextChange('stockStatus', e.target.value)}
            style={{ width: 'auto', minWidth: '135px' }}
          >
            <option value="ALL">All Stock Status</option>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>
        </div>

        {/* Sorting Dropdown */}
        <div className="filter-item">
          <select
            className="form-select"
            value={filters.sortBy}
            onChange={(e) => handleTextChange('sortBy', e.target.value)}
            style={{ width: 'auto', minWidth: '160px' }}
          >
            <option value="recent_desc">Recently Added</option>
            <option value="name_asc">Name: A to Z</option>
            <option value="name_desc">Name: Z to A</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="qty_asc">Qty: Low to High</option>
            <option value="qty_desc">Qty: High to Low</option>
            <option value="value_desc">Highest Valuation</option>
            <option value="id_asc">ID: Ascending</option>
            <option value="id_desc">ID: Descending</option>
          </select>
        </div>

        {/* Favorites Filter Toggle */}
        <Button
          variant={filters.favoritesOnly ? 'primary' : 'outline'}
          size="sm"
          icon={<Star size={14} fill={filters.favoritesOnly ? 'currentColor' : 'none'} />}
          onClick={() => handleTextChange('favoritesOnly', !filters.favoritesOnly)}
          title="Filter favorites"
        >
          Favorites
        </Button>

        {/* Advanced Filters Toggle */}
        <Button
          variant={showAdvanced ? 'secondary' : 'outline'}
          size="sm"
          icon={<SlidersHorizontal size={14} />}
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          {showAdvanced ? 'Fewer Filters' : 'More Filters'}
        </Button>

        {/* View Mode Toggle: Table vs Grid */}
        <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          <button
            type="button"
            className="theme-toggle-btn"
            style={{
              borderRadius: 0,
              border: 'none',
              backgroundColor: viewMode === 'table' ? 'var(--primary-gradient)' : 'transparent',
              color: viewMode === 'table' ? '#ffffff' : 'var(--text-secondary)',
            }}
            onClick={() => onViewModeChange('table')}
            title="Table View"
          >
            <List size={16} />
          </button>
          <button
            type="button"
            className="theme-toggle-btn"
            style={{
              borderRadius: 0,
              border: 'none',
              backgroundColor: viewMode === 'grid' ? 'var(--primary-gradient)' : 'transparent',
              color: viewMode === 'grid' ? '#ffffff' : 'var(--text-secondary)',
            }}
            onClick={() => onViewModeChange('grid')}
            title="Grid / Card View"
          >
            <LayoutGrid size={16} />
          </button>
        </div>

        {/* Reset All Filters Button */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw size={14} />}
            onClick={onResetFilters}
            title="Reset every search and filter criteria"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Advanced Filter Row (Price Range, Qty Range, Supplier) */}
      {showAdvanced && (
        <div className="filter-row-advanced">
          {/* Supplier Dropdown */}
          <div className="filter-item">
            <label htmlFor="filter-supplier">Supplier:</label>
            <select
              id="filter-supplier"
              className="form-select"
              value={filters.supplier}
              onChange={(e) => handleTextChange('supplier', e.target.value)}
              style={{ width: 'auto', minWidth: '140px' }}
            >
              <option value="ALL">All Suppliers</option>
              {suppliers.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="filter-item">
            <label>Price (₹):</label>
            <div className="range-inputs">
              <input
                type="number"
                className="form-input range-input"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => handleTextChange('minPrice', e.target.value)}
                min="0"
              />
              <span>–</span>
              <input
                type="number"
                className="form-input range-input"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => handleTextChange('maxPrice', e.target.value)}
                min="0"
              />
            </div>
          </div>

          {/* Quantity Range */}
          <div className="filter-item">
            <label>Qty:</label>
            <div className="range-inputs">
              <input
                type="number"
                className="form-input range-input"
                placeholder="Min"
                value={filters.minQty}
                onChange={(e) => handleTextChange('minQty', e.target.value)}
                min="0"
              />
              <span>–</span>
              <input
                type="number"
                className="form-input range-input"
                placeholder="Max"
                value={filters.maxQty}
                onChange={(e) => handleTextChange('maxQty', e.target.value)}
                min="0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductFilters;
