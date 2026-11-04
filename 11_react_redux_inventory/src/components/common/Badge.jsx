import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { getStockStatus } from '../../utils/calculations';

export const StockBadge = ({ product }) => {
  const status = getStockStatus(product);

  switch (status) {
    case 'IN_STOCK':
      return (
        <span className="badge badge-in-stock">
          <CheckCircle2 size={12} /> In Stock
        </span>
      );
    case 'LOW_STOCK':
      return (
        <span className="badge badge-low-stock">
          <AlertTriangle size={12} /> Low Stock
        </span>
      );
    case 'OUT_OF_STOCK':
      return (
        <span className="badge badge-out-of-stock">
          <AlertCircle size={12} /> Out of Stock
        </span>
      );
    default:
      return null;
  }
};

export const CategoryBadge = ({ category }) => {
  if (!category) return null;
  return <span className="badge badge-category">{category}</span>;
};

export default StockBadge;
