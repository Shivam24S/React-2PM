import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  bulkDelete,
  bulkUpdateCategory,
  clearSelection,
} from '../../features/inventory/inventorySlice';
import { logActivity } from '../../features/activity/activitySlice';
import { addNotification } from '../../features/preferences/preferencesSlice';
import { exportToCsv, exportToJson } from '../../utils/exportUtils';
import Button from '../common/Button';
import Modal from '../common/Modal';
import {
  Trash2,
  Download,
  FolderEdit,
  X,
  CheckSquare,
  AlertTriangle,
} from 'lucide-react';

const BulkActionsBar = () => {
  const dispatch = useDispatch();
  const selectedIds = useSelector((state) => state.inventory.selectedProductIds);
  const products = useSelector((state) => state.inventory.products);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  if (selectedIds.length === 0) return null;

  const selectedProducts = products.filter((p) => selectedIds.includes(p.id));

  const handleConfirmDelete = () => {
    const count = selectedIds.length;
    dispatch(bulkDelete());

    dispatch(
      logActivity({
        type: 'Product Deleted',
        description: `Bulk deleted ${count} products from inventory`,
      })
    );

    dispatch(
      addNotification({
        type: 'success',
        title: 'Bulk Delete Completed',
        message: `Successfully removed ${count} products from inventory.`,
      })
    );

    setShowDeleteModal(false);
  };

  const handleConfirmCategoryUpdate = () => {
    if (!newCategory.trim()) return;

    const count = selectedIds.length;
    const catTrimmed = newCategory.trim();

    dispatch(bulkUpdateCategory(catTrimmed));

    dispatch(
      logActivity({
        type: 'Product Updated',
        description: `Bulk updated category to "${catTrimmed}" for ${count} products`,
      })
    );

    dispatch(
      addNotification({
        type: 'success',
        title: 'Category Updated',
        message: `Updated category for ${count} products to "${catTrimmed}".`,
      })
    );

    setShowCategoryModal(false);
    setNewCategory('');
  };

  const handleExportSelectedCsv = () => {
    exportToCsv(selectedProducts, `selected_products_${Date.now()}.csv`);
  };

  const handleExportSelectedJson = () => {
    exportToJson(selectedProducts, `selected_products_${Date.now()}.json`);
  };

  return (
    <>
      <div className="bulk-actions-bar">
        <div className="bulk-count">
          <CheckSquare size={18} />
          <span>
            {selectedIds.length} {selectedIds.length === 1 ? 'product' : 'products'} selected
          </span>
        </div>

        <div className="bulk-buttons">
          <Button
            size="sm"
            variant="outline"
            icon={<Download size={14} />}
            onClick={handleExportSelectedCsv}
          >
            Export CSV
          </Button>

          <Button
            size="sm"
            variant="outline"
            icon={<Download size={14} />}
            onClick={handleExportSelectedJson}
          >
            Export JSON
          </Button>

          <Button
            size="sm"
            variant="secondary"
            icon={<FolderEdit size={14} />}
            onClick={() => setShowCategoryModal(true)}
          >
            Change Category
          </Button>

          <Button
            size="sm"
            variant="danger"
            icon={<Trash2 size={14} />}
            onClick={() => setShowDeleteModal(true)}
          >
            Delete Selected
          </Button>

          <Button
            size="sm"
            variant="ghost"
            icon={<X size={14} />}
            onClick={() => dispatch(clearSelection())}
            title="Deselect all"
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Bulk Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        size="sm"
        icon={<AlertTriangle size={20} color="#ef4444" />}
        title="Confirm Bulk Deletion"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Delete {selectedIds.length} Products
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Are you sure you want to delete <strong>{selectedIds.length}</strong> selected products?
          This action cannot be undone.
        </p>
      </Modal>

      {/* Bulk Category Change Modal */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        size="sm"
        icon={<FolderEdit size={20} color="#4f46e5" />}
        title="Update Category for Selected Products"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCategoryModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!newCategory.trim()}
              onClick={handleConfirmCategoryUpdate}
            >
              Apply to {selectedIds.length} Products
            </Button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label" htmlFor="bulk-new-category">
            New Category Name <span className="form-label-required">*</span>
          </label>
          <input
            id="bulk-new-category"
            type="text"
            className="form-input"
            placeholder="e.g. accessories, hardware"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
        </div>
      </Modal>
    </>
  );
};

export default BulkActionsBar;
