import React, { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  deleteProduct,
  setEditValue,
  toggleFavorite,
  toggleSelectProduct,
  selectAllProducts,
  setSelectedDetailProduct,
} from '../../features/inventory/inventorySlice';
import { logActivity } from '../../features/activity/activitySlice';
import { addNotification } from '../../features/preferences/preferencesSlice';
import { formatCurrency, formatNumber, getStockStatus } from '../../utils/calculations';
import ProductFilters from './ProductFilters';
import BulkActionsBar from './BulkActionsBar';
import ProductCard from './ProductCard';
import { StockBadge } from '../common/Badge';
import Button from '../common/Button';
import Modal from '../common/Modal';
import {
  Star,
  Boxes,
  Edit,
  Trash2,
  Eye,
  Plus,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
} from 'lucide-react';

const ProductList = ({
  onOpenAddModal,
  onOpenStockAdjust,
  externalStockFilter = null,
  onClearExternalFilter = null,
}) => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.inventory.products);
  const selectedIds = useSelector((state) => state.inventory.selectedProductIds);

  // View mode: 'table' or 'grid'
  const [viewMode, setViewMode] = useState('table');

  // Pagination state
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Delete modal state
  const [productToDelete, setProductToDelete] = useState(null);

  // Filters state
  const [filters, setFilters] = useState({
    search: '',
    category: 'ALL',
    stockStatus: externalStockFilter || 'ALL',
    supplier: 'ALL',
    favoritesOnly: false,
    minPrice: '',
    maxPrice: '',
    minQty: '',
    maxQty: '',
    sortBy: 'recent_desc',
  });

  // Extract unique categories and suppliers
  const { categories, suppliers } = useMemo(() => {
    const catSet = new Set();
    const supSet = new Set();
    products.forEach((p) => {
      if (p.category) catSet.add(p.category.trim().toLowerCase());
      if (p.supplier) supSet.add(p.supplier.trim());
    });
    return {
      categories: Array.from(catSet).sort(),
      suppliers: Array.from(supSet).sort(),
    };
  }, [products]);

  // Reset filters
  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: 'ALL',
      stockStatus: 'ALL',
      supplier: 'ALL',
      favoritesOnly: false,
      minPrice: '',
      maxPrice: '',
      minQty: '',
      maxQty: '',
      sortBy: 'recent_desc',
    });
    if (onClearExternalFilter) onClearExternalFilter();
    setCurrentPage(1);
  };

  // Filter & Sort logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search query
    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      result = result.filter((p) => {
        const nameMatch = p.name && p.name.toLowerCase().includes(q);
        const skuMatch = p.sku && p.sku.toLowerCase().includes(q);
        const catMatch = p.category && p.category.toLowerCase().includes(q);
        const supMatch = p.supplier && p.supplier.toLowerCase().includes(q);
        return nameMatch || skuMatch || catMatch || supMatch;
      });
    }

    // Category filter
    if (filters.category !== 'ALL') {
      result = result.filter(
        (p) => p.category && p.category.trim().toLowerCase() === filters.category.toLowerCase()
      );
    }

    // Stock Status filter
    if (filters.stockStatus !== 'ALL') {
      result = result.filter((p) => getStockStatus(p) === filters.stockStatus);
    }

    // Supplier filter
    if (filters.supplier !== 'ALL') {
      result = result.filter((p) => p.supplier && p.supplier.trim() === filters.supplier);
    }

    // Favorites only
    if (filters.favoritesOnly) {
      result = result.filter((p) => Boolean(p.isFavorite));
    }

    // Price range
    if (filters.minPrice !== '' && !isNaN(Number(filters.minPrice))) {
      result = result.filter((p) => {
        const price = Number(p.purchasePrice !== undefined ? p.purchasePrice : p.price) || 0;
        return price >= Number(filters.minPrice);
      });
    }
    if (filters.maxPrice !== '' && !isNaN(Number(filters.maxPrice))) {
      result = result.filter((p) => {
        const price = Number(p.purchasePrice !== undefined ? p.purchasePrice : p.price) || 0;
        return price <= Number(filters.maxPrice);
      });
    }

    // Quantity range
    if (filters.minQty !== '' && !isNaN(Number(filters.minQty))) {
      result = result.filter((p) => (Number(p.qty) || 0) >= Number(filters.minQty));
    }
    if (filters.maxQty !== '' && !isNaN(Number(filters.maxQty))) {
      result = result.filter((p) => (Number(p.qty) || 0) <= Number(filters.maxQty));
    }

    // Sorting
    result.sort((a, b) => {
      const priceA = Number(a.purchasePrice !== undefined ? a.purchasePrice : a.price) || 0;
      const priceB = Number(b.purchasePrice !== undefined ? b.purchasePrice : b.price) || 0;
      const qtyA = Number(a.qty) || 0;
      const qtyB = Number(b.qty) || 0;
      const valA = qtyA * priceA;
      const valB = qtyB * priceB;

      switch (filters.sortBy) {
        case 'name_asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name_desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'price_asc':
          return priceA - priceB;
        case 'price_desc':
          return priceB - priceA;
        case 'qty_asc':
          return qtyA - qtyB;
        case 'qty_desc':
          return qtyB - qtyA;
        case 'value_desc':
          return valB - valA;
        case 'id_asc':
          return Number(a.id) - Number(b.id);
        case 'id_desc':
          return Number(b.id) - Number(a.id);
        case 'recent_desc':
        default: {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : Number(a.id);
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : Number(b.id);
          return timeB - timeA;
        }
      }
    });

    return result;
  }, [products, filters]);

  // Pagination calculation
  const totalRecords = filteredProducts.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return filteredProducts.slice(startIndex, startIndex + pageSize);
  }, [filteredProducts, safeCurrentPage, pageSize]);

  // Bulk selection handling
  const allCurrentPageSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every((p) => selectedIds.includes(p.id));

  const handleSelectAllToggle = () => {
    if (allCurrentPageSelected) {
      // Unselect only current page items
      const currentPageIds = new Set(paginatedProducts.map((p) => p.id));
      dispatch(selectAllProducts(selectedIds.filter((id) => !currentPageIds.has(id))));
    } else {
      // Select current page items
      const combined = Array.from(
        new Set([...selectedIds, ...paginatedProducts.map((p) => p.id)])
      );
      dispatch(selectAllProducts(combined));
    }
  };

  // Delete product action
  const handleConfirmDelete = () => {
    if (!productToDelete) return;

    dispatch(deleteProduct(productToDelete.id));

    dispatch(
      logActivity({
        productId: productToDelete.id,
        productName: productToDelete.name,
        type: 'Product Deleted',
        prevQty: productToDelete.qty,
        newQty: 0,
        description: `Permanently removed "${productToDelete.name}" from inventory`,
      })
    );

    dispatch(
      addNotification({
        type: 'success',
        title: 'Product Deleted',
        message: `"${productToDelete.name}" was removed from inventory.`,
      })
    );

    setProductToDelete(null);
  };

  return (
    <div className="inventory-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>Product Inventory</h1>
          <p>
            Manage stock levels, product catalog, pricing, suppliers, and bulk operations.
          </p>
        </div>

        <div className="page-actions">
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={onOpenAddModal}
          >
            Add Product
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <ProductFilters
        filters={filters}
        onFilterChange={(newFilters) => {
          setFilters(newFilters);
          setCurrentPage(1);
        }}
        onResetFilters={handleResetFilters}
        categories={categories}
        suppliers={suppliers}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Bulk Actions Banner */}
      <BulkActionsBar />

      {/* Product Display: Table View or Grid View */}
      {paginatedProducts.length === 0 ? (
        <div className="table-card">
          <div className="empty-state">
            <div className="empty-state-icon">
              <PackageOpen size={28} />
            </div>
            <h3>No Products Found</h3>
            <p>
              {products.length === 0
                ? 'Your inventory is currently empty. Get started by adding your first product.'
                : 'No products match your current search and filter criteria.'}
            </p>
            {products.length === 0 ? (
              <Button
                variant="primary"
                icon={<Plus size={16} />}
                onClick={onOpenAddModal}
              >
                Add Your First Product
              </Button>
            ) : (
              <Button variant="outline" onClick={handleResetFilters}>
                Clear All Filters
              </Button>
            )}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="products-cards-grid">
          {paginatedProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onOpenStockAdjust={onOpenStockAdjust}
              onOpenDeleteConfirm={setProductToDelete}
              onOpenEdit={onOpenAddModal}
            />
          ))}
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th style={{ width: 40, textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={allCurrentPageSelected}
                      onChange={handleSelectAllToggle}
                      aria-label="Select all products on page"
                      style={{ cursor: 'pointer' }}
                    />
                  </th>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Cost Price</th>
                  <th>Selling Price</th>
                  <th>Inventory Value</th>
                  <th>Stock Status</th>
                  <th>Supplier</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((p) => {
                  const isSelected = selectedIds.includes(p.id);
                  const qty = Number(p.qty) || 0;
                  const purchasePrice = Number(
                    p.purchasePrice !== undefined ? p.purchasePrice : p.price
                  ) || 0;
                  const sellingPrice = Number(
                    p.sellingPrice !== undefined ? p.sellingPrice : purchasePrice * 1.25
                  ) || 0;
                  const inventoryValue = qty * purchasePrice;

                  return (
                    <tr key={p.id} className={isSelected ? 'selected-row' : ''}>
                      <td style={{ textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => dispatch(toggleSelectProduct(p.id))}
                          aria-label={`Select ${p.name}`}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>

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
                            <span className="product-sku-code">ID: #{p.id}</span>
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
                        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                          {formatNumber(qty)}
                        </span>{' '}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          (min {p.minStock || 5})
                        </span>
                      </td>

                      <td>{formatCurrency(purchasePrice)}</td>
                      <td>{formatCurrency(sellingPrice)}</td>
                      <td>
                        <strong>{formatCurrency(inventoryValue)}</strong>
                      </td>

                      <td>
                        <StockBadge product={p} />
                      </td>

                      <td>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {p.supplier || 'Standard'}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          {/* Favorite toggle */}
                          <button
                            type="button"
                            className="theme-toggle-btn"
                            style={{
                              width: 32,
                              height: 32,
                              color: p.isFavorite ? '#f59e0b' : 'var(--text-muted)',
                            }}
                            onClick={() => dispatch(toggleFavorite(p.id))}
                            title={p.isFavorite ? 'Favorited' : 'Add to favorites'}
                          >
                            <Star size={14} fill={p.isFavorite ? '#f59e0b' : 'none'} />
                          </button>

                          {/* Quick Inspect */}
                          <button
                            type="button"
                            className="theme-toggle-btn"
                            style={{ width: 32, height: 32 }}
                            onClick={() => dispatch(setSelectedDetailProduct(p.id))}
                            title="Inspect Details"
                          >
                            <Eye size={14} />
                          </button>

                          {/* Quick Stock Adjust */}
                          <button
                            type="button"
                            className="theme-toggle-btn"
                            style={{ width: 32, height: 32 }}
                            onClick={() => onOpenStockAdjust(p)}
                            title="Adjust Stock"
                          >
                            <Boxes size={14} />
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            className="theme-toggle-btn"
                            style={{ width: 32, height: 32 }}
                            onClick={() => {
                              dispatch(setEditValue(p.id));
                              onOpenAddModal();
                            }}
                            title="Edit Product"
                          >
                            <Edit size={14} />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            className="theme-toggle-btn"
                            style={{ width: 32, height: 32, color: 'var(--danger)' }}
                            onClick={() => setProductToDelete(p)}
                            title="Delete Product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Bar */}
      {totalRecords > 0 && (
        <div className="pagination-wrapper" style={{ borderRadius: 'var(--radius-lg)' }}>
          <div className="pagination-info">
            Showing{' '}
            <strong>
              {Math.min(totalRecords, (safeCurrentPage - 1) * pageSize + 1)}
            </strong>{' '}
            to <strong>{Math.min(totalRecords, safeCurrentPage * pageSize)}</strong> of{' '}
            <strong>{totalRecords}</strong> products
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Page size selector: 5, 10, 20, 50 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem' }}>
              <label htmlFor="page-size-select" style={{ color: 'var(--text-secondary)' }}>
                Per page:
              </label>
              <select
                id="page-size-select"
                className="form-select"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                style={{ width: 'auto', padding: '0.3rem 0.6rem', fontSize: '0.825rem' }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            {/* Page Navigation */}
            <div className="pagination-controls">
              <button
                type="button"
                className="page-btn"
                disabled={safeCurrentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                // Only show reasonable number of page numbers if total pages is large
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= safeCurrentPage - 1 && pageNum <= safeCurrentPage + 1)
                ) {
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      className={`page-btn ${pageNum === safeCurrentPage ? 'active' : ''}`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                }
                if (pageNum === safeCurrentPage - 2 || pageNum === safeCurrentPage + 2) {
                  return <span key={pageNum} style={{ padding: '0 4px', color: 'var(--text-muted)' }}>…</span>;
                }
                return null;
              })}

              <button
                type="button"
                className="page-btn"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        size="sm"
        icon={<AlertTriangle size={20} color="#ef4444" />}
        title="Confirm Product Deletion"
        footer={
          <>
            <Button variant="secondary" onClick={() => setProductToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Delete Product
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Are you sure you want to delete{' '}
          <strong>&ldquo;{productToDelete?.name}&rdquo;</strong> (SKU: {productToDelete?.sku || 'N/A'})?
          This will remove it from all warehouse inventory and valuation calculations.
        </p>
      </Modal>
    </div>
  );
};

export default ProductList;
