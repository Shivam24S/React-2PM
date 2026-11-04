import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { add, updateProduct, clearEditValue } from '../features/inventory/inventorySlice';
import { logActivity } from '../features/activity/activitySlice';
import { addNotification } from '../features/preferences/preferencesSlice';

const AddFormContent = ({ editVal }) => {
  const dispatch = useDispatch();
  const [input, setInput] = useState(() => {
    if (editVal) {
      return {
        name: editVal.name || '',
        qty: editVal.qty !== undefined ? editVal.qty : '',
        price: editVal.purchasePrice !== undefined ? editVal.purchasePrice : (editVal.price || ''),
        category: editVal.category || '',
      };
    }
    return {
      name: '',
      qty: '',
      price: '',
      category: '',
    };
  });

  const handleChange = (field, e) => {
    setInput((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!input.name || input.qty === '' || input.price === '' || !input.category) {
      return alert('All fields are required.');
    }

    if (Number(input.qty) < 0 || Number(input.price) < 0) {
      return alert('Quantity and Price cannot be negative.');
    }

    if (editVal) {
      dispatch(
        updateProduct({
          id: editVal.id,
          ...input,
          qty: Number(input.qty),
          price: Number(input.price),
          purchasePrice: Number(input.price),
        })
      );
      dispatch(
        logActivity({
          productId: editVal.id,
          productName: input.name,
          type: 'Product Updated',
          description: `Updated product "${input.name}" via quick form`,
        })
      );
      dispatch(
        addNotification({
          type: 'success',
          title: 'Product Updated',
          message: `"${input.name}" was updated.`,
        })
      );
    } else {
      dispatch(
        add({
          ...input,
          qty: Number(input.qty),
          price: Number(input.price),
          purchasePrice: Number(input.price),
        })
      );
      dispatch(
        logActivity({
          productName: input.name,
          type: 'Product Added',
          newQty: Number(input.qty),
          description: `Added "${input.name}" via quick form`,
        })
      );
      dispatch(
        addNotification({
          type: 'success',
          title: 'Product Added',
          message: `"${input.name}" was added to inventory.`,
        })
      );
    }

    setInput({
      name: '',
      qty: '',
      price: '',
      category: '',
    });
    dispatch(clearEditValue());
  };

  return (
    <div className="filter-card">
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
        {editVal ? 'Edit Product' : 'Quick Add Product'}
      </h3>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
          <div>
            <label className="form-label" htmlFor="quick-add-name">Name</label>
            <input
              id="quick-add-name"
              className="form-input"
              type="text"
              value={input.name}
              onChange={(e) => handleChange('name', e)}
              placeholder="Product name"
            />
          </div>
          <div>
            <label className="form-label" htmlFor="quick-add-qty">Qty</label>
            <input
              id="quick-add-qty"
              className="form-input"
              type="number"
              min="0"
              value={input.qty}
              onChange={(e) => handleChange('qty', e)}
              placeholder="Quantity"
            />
          </div>
          <div>
            <label className="form-label" htmlFor="quick-add-price">Price (₹)</label>
            <input
              id="quick-add-price"
              className="form-input"
              type="number"
              min="0"
              value={input.price}
              onChange={(e) => handleChange('price', e)}
              placeholder="Price"
            />
          </div>
          <div>
            <label className="form-label" htmlFor="quick-add-category">Category</label>
            <input
              id="quick-add-category"
              className="form-input"
              type="text"
              value={input.category}
              onChange={(e) => handleChange('category', e)}
              placeholder="Category"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
          <button type="submit" className="btn btn-primary btn-sm">
            {editVal ? 'Update Product' : 'Add Product'}
          </button>
          {editVal && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => dispatch(clearEditValue())}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

const Add = () => {
  const { editVal } = useSelector((state) => state.inventory);
  return <AddFormContent key={editVal ? editVal.id : 'new'} editVal={editVal} />;
};

export default Add;
