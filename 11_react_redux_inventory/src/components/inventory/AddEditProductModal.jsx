import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { add, updateProduct, clearEditValue } from '../../features/inventory/inventorySlice';
import { logActivity } from '../../features/activity/activitySlice';
import { addNotification } from '../../features/preferences/preferencesSlice';
import { validateProductInput } from '../../utils/validation';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { PlusCircle, Edit3 } from 'lucide-react';

const AddEditProductModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.inventory.products);
  const editVal = useSelector((state) => state.inventory.editVal);

  const isEditMode = Boolean(editVal);

  const [formData, setFormData] = useState(() => {
    if (editVal) {
      return {
        name: editVal.name || '',
        category: editVal.category || '',
        qty: editVal.qty !== undefined ? editVal.qty : '',
        purchasePrice: editVal.purchasePrice !== undefined ? editVal.purchasePrice : (editVal.price || ''),
        sellingPrice: editVal.sellingPrice !== undefined ? editVal.sellingPrice : '',
        sku: editVal.sku || '',
        supplier: editVal.supplier || '',
        minStock: editVal.minStock !== undefined ? editVal.minStock : 5,
        description: editVal.description || '',
        imageUrl: editVal.imageUrl || '',
      };
    }
    return {
      name: '',
      category: '',
      qty: '',
      purchasePrice: '',
      sellingPrice: '',
      sku: '',
      supplier: '',
      minStock: 5,
      description: '',
      imageUrl: '',
    };
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };

      // Auto-suggest selling price if purchase price changes and selling price is untouched
      if (field === 'purchasePrice' && !touched.sellingPrice && !isEditMode) {
        const num = Number(value);
        if (!isNaN(num) && num > 0) {
          next.sellingPrice = Math.round(num * 1.25);
        }
      }

      // Auto-generate SKU if name changes and SKU hasn't been manually altered
      if (field === 'name' && !touched.sku && !isEditMode) {
        const cleanName = value.replace(/[^A-Za-z0-9]/g, '').substring(0, 4).toUpperCase();
        if (cleanName.length >= 2) {
          next.sku = `SKU-${cleanName}-${Math.floor(100 + Math.random() * 900)}`;
        }
      }

      return next;
    });

    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const result = validateProductInput(formData, products, isEditMode ? editVal.id : null);
    if (result.errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: result.errors[field] }));
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();

    const { isValid, errors: validationErrors } = validateProductInput(
      formData,
      products,
      isEditMode ? editVal.id : null
    );

    if (!isValid) {
      setErrors(validationErrors);
      setTouched(
        Object.keys(validationErrors).reduce((acc, key) => {
          acc[key] = true;
          return acc;
        }, {})
      );
      return;
    }

    const cleanPayload = {
      ...formData,
      qty: Math.floor(Number(formData.qty)),
      purchasePrice: Number(formData.purchasePrice),
      price: Number(formData.purchasePrice), // backward compatibility
      sellingPrice: Number(formData.sellingPrice || Number(formData.purchasePrice) * 1.25),
      minStock: Number(formData.minStock || 5),
    };

    if (isEditMode) {
      dispatch(updateProduct({ id: editVal.id, ...cleanPayload }));

      dispatch(
        logActivity({
          productId: editVal.id,
          productName: cleanPayload.name,
          type: 'Product Updated',
          prevQty: editVal.qty,
          newQty: cleanPayload.qty,
          description: `Updated product specifications for "${cleanPayload.name}"`,
        })
      );

      dispatch(
        addNotification({
          type: 'success',
          title: 'Product Updated',
          message: `"${cleanPayload.name}" has been updated successfully.`,
        })
      );
    } else {
      dispatch(add(cleanPayload));

      dispatch(
        logActivity({
          productName: cleanPayload.name,
          type: 'Product Added',
          prevQty: 0,
          newQty: cleanPayload.qty,
          change: `+${cleanPayload.qty}`,
          description: `Created new product entry for "${cleanPayload.name}"`,
        })
      );

      dispatch(
        addNotification({
          type: 'success',
          title: 'Product Created',
          message: `"${cleanPayload.name}" was added to inventory.`,
        })
      );
    }

    handleClose();
  };

  const handleClose = () => {
    dispatch(clearEditValue());
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      icon={isEditMode ? <Edit3 size={20} color="#4f46e5" /> : <PlusCircle size={20} color="#4f46e5" />}
      title={isEditMode ? `Edit Product: ${editVal?.name}` : 'Create New Product'}
      subtitle={
        isEditMode
          ? 'Modify specifications, prices, and inventory parameters.'
          : 'Add a new item to your active inventory catalog.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {isEditMode ? 'Save Changes' : 'Create Product'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {/* Name & SKU row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="prod-name">
              Product Name <span className="form-label-required">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              className={`form-input ${errors.name ? 'has-error' : ''}`}
              placeholder="e.g. Wireless Ergonomic Keyboard"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              onBlur={() => handleBlur('name')}
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-sku">
              SKU / Product Code
            </label>
            <input
              id="prod-sku"
              type="text"
              className={`form-input ${errors.sku ? 'has-error' : ''}`}
              placeholder="e.g. SKU-KEYB-101"
              value={formData.sku}
              onChange={(e) => handleChange('sku', e.target.value)}
              onBlur={() => handleBlur('sku')}
            />
            {errors.sku && <span className="form-error">{errors.sku}</span>}
          </div>
        </div>

        {/* Category & Supplier row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="prod-category">
              Category <span className="form-label-required">*</span>
            </label>
            <input
              id="prod-category"
              type="text"
              className={`form-input ${errors.category ? 'has-error' : ''}`}
              placeholder="e.g. electronics, fashion, accessories"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              onBlur={() => handleBlur('category')}
            />
            {errors.category && <span className="form-error">{errors.category}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-supplier">
              Supplier Name
            </label>
            <input
              id="prod-supplier"
              type="text"
              className="form-input"
              placeholder="e.g. NexGen Logistics Ltd"
              value={formData.supplier}
              onChange={(e) => handleChange('supplier', e.target.value)}
            />
          </div>
        </div>

        {/* Quantity & Min Stock row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="prod-qty">
              Initial Quantity <span className="form-label-required">*</span>
            </label>
            <input
              id="prod-qty"
              type="number"
              className={`form-input ${errors.qty ? 'has-error' : ''}`}
              placeholder="0"
              min="0"
              value={formData.qty}
              onChange={(e) => handleChange('qty', e.target.value)}
              onBlur={() => handleBlur('qty')}
            />
            {errors.qty && <span className="form-error">{errors.qty}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-min-stock">
              Minimum Stock Threshold
            </label>
            <input
              id="prod-min-stock"
              type="number"
              className={`form-input ${errors.minStock ? 'has-error' : ''}`}
              placeholder="5"
              min="0"
              value={formData.minStock}
              onChange={(e) => handleChange('minStock', e.target.value)}
              onBlur={() => handleBlur('minStock')}
            />
            {errors.minStock && <span className="form-error">{errors.minStock}</span>}
            <span className="form-help">Trigger low stock alert when quantity reaches this value</span>
          </div>
        </div>

        {/* Purchase Price & Selling Price row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="prod-purchase-price">
              Purchase Cost (₹) <span className="form-label-required">*</span>
            </label>
            <input
              id="prod-purchase-price"
              type="number"
              className={`form-input ${errors.purchasePrice ? 'has-error' : ''}`}
              placeholder="e.g. 2500"
              min="0"
              value={formData.purchasePrice}
              onChange={(e) => handleChange('purchasePrice', e.target.value)}
              onBlur={() => handleBlur('purchasePrice')}
            />
            {errors.purchasePrice && <span className="form-error">{errors.purchasePrice}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-selling-price">
              Retail Selling Price (₹)
            </label>
            <input
              id="prod-selling-price"
              type="number"
              className={`form-input ${errors.sellingPrice ? 'has-error' : ''}`}
              placeholder="e.g. 3499"
              min="0"
              value={formData.sellingPrice}
              onChange={(e) => handleChange('sellingPrice', e.target.value)}
              onBlur={() => handleBlur('sellingPrice')}
            />
            {errors.sellingPrice && <span className="form-error">{errors.sellingPrice}</span>}
          </div>
        </div>

        {/* Product Image URL */}
        <div className="form-group">
          <label className="form-label" htmlFor="prod-image">
            Product Image URL (optional)
          </label>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <input
              id="prod-image"
              type="url"
              className="form-input"
              placeholder="https://example.com/image.jpg"
              value={formData.imageUrl}
              onChange={(e) => handleChange('imageUrl', e.target.value)}
            />
            {formData.imageUrl && (
              <img
                src={formData.imageUrl}
                alt="preview"
                style={{ width: 38, height: 38, borderRadius: '6px', objectFit: 'cover' }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            )}
          </div>
        </div>

        {/* Description */}
        <div className="form-group">
          <label className="form-label" htmlFor="prod-desc">
            Product Description
          </label>
          <textarea
            id="prod-desc"
            className="form-textarea"
            rows="3"
            placeholder="Technical specs, features, condition notes..."
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
          />
        </div>
      </form>
    </Modal>
  );
};

export default AddEditProductModal;
