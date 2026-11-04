import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  setEditValue,
  toggleFavorite,
} from '../../features/inventory/inventorySlice';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { StockBadge } from '../common/Badge';
import { formatCurrency, formatNumber } from '../../utils/calculations';
import {
  Boxes,
  Edit,
  Star,
  Copy,
  Layers,
} from 'lucide-react';
import { addNotification } from '../../features/preferences/preferencesSlice';

const ProductDetailsModal = ({ isOpen, onClose, onOpenStockAdjust, onOpenEdit }) => {
  const dispatch = useDispatch();
  const product = useSelector((state) => state.inventory.selectedDetailProduct);

  if (!product) return null;

  const qty = Number(product.qty) || 0;
  const purchasePrice = Number(product.purchasePrice !== undefined ? product.purchasePrice : product.price) || 0;
  const sellingPrice = Number(product.sellingPrice !== undefined ? product.sellingPrice : purchasePrice * 1.25) || 0;
  const inventoryValue = qty * purchasePrice;
  const potentialSellingValue = qty * sellingPrice;
  const unitProfit = sellingPrice - purchasePrice;
  const marginPercent = purchasePrice > 0 ? ((unitProfit / purchasePrice) * 100).toFixed(1) : 0;
  const minStock = Number(product.minStock) || 5;

  const handleCopySku = () => {
    if (product.sku) {
      navigator.clipboard.writeText(product.sku);
      dispatch(
        addNotification({
          type: 'info',
          title: 'Copied to Clipboard',
          message: `SKU "${product.sku}" copied!`,
        })
      );
    }
  };

  const handleEditClick = () => {
    dispatch(setEditValue(product.id));
    onClose();
    if (onOpenEdit) onOpenEdit();
  };

  const handleStockClick = () => {
    onClose();
    if (onOpenStockAdjust) onOpenStockAdjust(product);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      icon={<Layers size={20} color="#4f46e5" />}
      title={product.name}
      subtitle={`Product ID: #${product.id} • SKU: ${product.sku || 'N/A'}`}
      footer={
        <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button
            variant="ghost"
            icon={<Star size={16} fill={product.isFavorite ? '#f59e0b' : 'none'} color={product.isFavorite ? '#f59e0b' : 'currentColor'} />}
            onClick={() => dispatch(toggleFavorite(product.id))}
          >
            {product.isFavorite ? 'Favorited' : 'Favorite'}
          </Button>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Button variant="secondary" icon={<Boxes size={16} />} onClick={handleStockClick}>
              Adjust Stock
            </Button>
            <Button variant="primary" icon={<Edit size={16} />} onClick={handleEditClick}>
              Edit Product
            </Button>
          </div>
        </div>
      }
    >
      <div className="details-grid">
        {/* Left Column: Image & Status */}
        <div className="details-image-panel">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="details-image"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div
              className="product-thumb-fallback"
              style={{ width: '100%', height: 200, fontSize: '2.5rem', fontWeight: 800 }}
            >
              {product.name.substring(0, 2).toUpperCase()}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="form-help">Current Status</span>
              <StockBadge product={product} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="form-help">Category</span>
              <span className="badge badge-category">{product.category}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="form-help">Supplier</span>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>{product.supplier || 'Standard'}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="form-help">SKU Code</span>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontFamily: 'monospace',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
                onClick={handleCopySku}
                title="Click to copy SKU"
              >
                {product.sku || 'N/A'} <Copy size={12} />
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Financial & Stock Metrics */}
        <div className="details-metrics-panel">
          {product.description && (
            <div style={{ background: 'var(--bg-surface-secondary)', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
              <span className="form-help" style={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>Description</span>
              <p style={{ fontSize: '0.875rem', marginTop: '0.2rem', color: 'var(--text-secondary)' }}>
                {product.description}
              </p>
            </div>
          )}

          {/* Metric Grid 1: Stock and Threshold */}
          <div className="metric-row">
            <div className="metric-box">
              <span className="metric-box-title">Stock Available</span>
              <div className="metric-box-val" style={{ color: qty <= minStock ? 'var(--warning)' : 'var(--text-primary)' }}>
                {formatNumber(qty)} <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>units</span>
              </div>
              <span className="form-help">Min threshold: {minStock} units</span>
            </div>

            <div className="metric-box">
              <span className="metric-box-title">Inventory Valuation</span>
              <div className="metric-box-val" style={{ color: 'var(--primary-600)' }}>
                {formatCurrency(inventoryValue)}
              </div>
              <span className="form-help">Cost Basis (Qty × Purchase)</span>
            </div>
          </div>

          {/* Metric Grid 2: Pricing & Profit Margin */}
          <div className="metric-row">
            <div className="metric-box">
              <span className="metric-box-title">Cost vs. Selling Price</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>{formatCurrency(sellingPrice)}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                  {formatCurrency(purchasePrice)}
                </span>
              </div>
              <span className="form-help">Estimated Gross Margin: +{marginPercent}%</span>
            </div>

            <div className="metric-box">
              <span className="metric-box-title">Potential Retail Value</span>
              <div className="metric-box-val" style={{ color: 'var(--success)' }}>
                {formatCurrency(potentialSellingValue)}
              </div>
              <span className="form-help">
                Gross Profit Potential: {formatCurrency(potentialSellingValue - inventoryValue)}
              </span>
            </div>
          </div>

          {/* Timestamps */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '0.75rem',
            }}
          >
            <span>
              Created: {product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A'}
            </span>
            <span>
              Updated: {product.updatedAt ? new Date(product.updatedAt).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ProductDetailsModal;
