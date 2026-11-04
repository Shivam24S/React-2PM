import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  toggleFavorite,
  toggleSelectProduct,
  setSelectedDetailProduct,
  setEditValue,
} from '../../features/inventory/inventorySlice';
import { StockBadge } from '../common/Badge';
import Button from '../common/Button';
import { formatCurrency, formatNumber } from '../../utils/calculations';
import { Star, Boxes, Edit, Trash2, Eye } from 'lucide-react';

const ProductCard = ({ product, onOpenStockAdjust, onOpenDeleteConfirm, onOpenEdit }) => {
  const dispatch = useDispatch();
  const selectedIds = useSelector((state) => state.inventory.selectedProductIds);

  const isSelected = selectedIds.includes(product.id);
  const qty = Number(product.qty) || 0;
  const purchasePrice = Number(product.purchasePrice !== undefined ? product.purchasePrice : product.price) || 0;
  const sellingPrice = Number(product.sellingPrice !== undefined ? product.sellingPrice : purchasePrice * 1.25) || 0;
  const inventoryValue = qty * purchasePrice;

  return (
    <div className={`product-grid-card ${isSelected ? 'selected-row' : ''}`}>
      {/* Top Image & Favorite */}
      <div className="card-img-wrapper">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="card-img"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div
            className="product-thumb-fallback"
            style={{ width: '100%', height: '100%', borderRadius: 0, fontSize: '2rem' }}
          >
            {product.name.substring(0, 2).toUpperCase()}
          </div>
        )}

        {/* Favorite toggle button */}
        <button
          type="button"
          className={`card-favorite-btn ${product.isFavorite ? 'active' : ''}`}
          onClick={() => dispatch(toggleFavorite(product.id))}
          aria-label={product.isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
        >
          <Star size={16} fill={product.isFavorite ? '#f59e0b' : 'none'} />
        </button>

        {/* Selection Checkbox */}
        <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem' }}>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => dispatch(toggleSelectProduct(product.id))}
            style={{ width: 18, height: 18, cursor: 'pointer' }}
          />
        </div>
      </div>

      {/* Card Content */}
      <div className="card-content">
        <div className="card-meta-row">
          <span className="badge badge-category">{product.category}</span>
          <StockBadge product={product} />
        </div>

        <div>
          <h4
            className="card-title product-name-link"
            onClick={() => dispatch(setSelectedDetailProduct(product.id))}
          >
            {product.name}
          </h4>
          <span className="product-sku-code">{product.sku || `SKU-${product.id}`}</span>
        </div>

        <div className="card-prices-grid">
          <div className="card-price-item">
            <span className="card-price-label">Cost</span>
            <span className="card-price-val">{formatCurrency(purchasePrice)}</span>
          </div>
          <div className="card-price-item">
            <span className="card-price-label">Selling</span>
            <span className="card-price-val" style={{ color: 'var(--success)' }}>
              {formatCurrency(sellingPrice)}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.825rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            Stock: <strong>{formatNumber(qty)}</strong> units
          </span>
          <span style={{ color: 'var(--text-muted)' }}>
            Val: <strong>{formatCurrency(inventoryValue)}</strong>
          </span>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="card-footer">
        <Button
          size="sm"
          variant="ghost"
          icon={<Eye size={14} />}
          onClick={() => dispatch(setSelectedDetailProduct(product.id))}
          title="View Details"
        >
          Details
        </Button>

        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <Button
            size="sm"
            variant="outline"
            icon={<Boxes size={14} />}
            onClick={() => onOpenStockAdjust(product)}
            title="Adjust Stock"
          />
          <Button
            size="sm"
            variant="outline"
            icon={<Edit size={14} />}
            onClick={() => {
              dispatch(setEditValue(product.id));
              onOpenEdit();
            }}
            title="Edit Product"
          />
          <Button
            size="sm"
            variant="danger-outline"
            icon={<Trash2 size={14} />}
            onClick={() => onOpenDeleteConfirm(product)}
            title="Delete Product"
          />
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
