import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { adjustStock } from '../../features/inventory/inventorySlice';
import { logActivity } from '../../features/activity/activitySlice';
import { addNotification } from '../../features/preferences/preferencesSlice';
import { validateStockAdjustment } from '../../utils/validation';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Boxes, PlusCircle, MinusCircle, Sliders, AlertCircle } from 'lucide-react';

const StockManagementModal = ({ isOpen, onClose, targetProduct = null }) => {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.inventory.products);

  const [selectedId, setSelectedId] = useState(() => {
    if (targetProduct) return targetProduct.id;
    return products.length > 0 ? products[0].id : '';
  });

  const [operation, setOperation] = useState('add'); // 'add' | 'remove' | 'set'
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const currentProduct = products.find((p) => String(p.id) === String(selectedId));
  const currentQty = currentProduct ? Number(currentProduct.qty) || 0 : 0;

  const validation = validateStockAdjustment(currentQty, operation, amount);
  const projectedQty = validation.isValid ? validation.newQty : currentQty;

  const handleApplyClick = (e) => {
    e.preventDefault();
    if (!currentProduct) {
      setError('Please select a product.');
      return;
    }

    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    setError('');
    setShowConfirm(true);
  };

  const handleConfirmSubmit = () => {
    if (!validation.isValid || !currentProduct) return;

    const opLabel =
      operation === 'add'
        ? 'Stock Increased'
        : operation === 'remove'
          ? 'Stock Decreased'
          : 'Stock Adjusted';

    const changeFormatted =
      operation === 'add'
        ? `+${amount}`
        : operation === 'remove'
          ? `-${amount}`
          : `${projectedQty - currentQty >= 0 ? '+' : ''}${projectedQty - currentQty}`;

    dispatch(
      adjustStock({
        id: currentProduct.id,
        operation,
        amount: Number(amount),
      })
    );

    dispatch(
      logActivity({
        productId: currentProduct.id,
        productName: currentProduct.name,
        type: opLabel,
        prevQty: currentQty,
        newQty: projectedQty,
        change: changeFormatted,
        description: reason.trim() || `Inventory ${operation} adjustment of ${amount} units`,
      })
    );

    dispatch(
      addNotification({
        type: 'success',
        title: 'Stock Updated',
        message: `${currentProduct.name}: Stock changed from ${currentQty} to ${projectedQty} units.`,
      })
    );

    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<Boxes size={20} color="#4f46e5" />}
      title="Inventory Stock Adjustment"
      subtitle="Record stock arrivals, order dispatches, damage write-offs, or count reconciliation."
      footer={
        showConfirm ? (
          <>
            <Button variant="secondary" onClick={() => setShowConfirm(false)}>
              Back
            </Button>
            <Button variant="primary" onClick={handleConfirmSubmit}>
              Confirm Stock Change
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleApplyClick}>
              Review Adjustment
            </Button>
          </>
        )
      }
    >
      {showConfirm ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'center', padding: '0.5rem 0' }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: 'var(--primary-50)', color: 'var(--primary-600)', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Boxes size={24} />
          </div>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Confirm Inventory Adjustment?</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            You are about to adjust stock for <strong>{currentProduct?.name}</strong>:
          </p>
          <div className="stock-summary-box">
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PREVIOUS</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800 }}>{currentQty} units</div>
            </div>
            <div style={{ fontSize: '1.2rem', color: 'var(--primary-600)' }}>➜</div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>NEW STOCK</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--success)' }}>
                {projectedQty} units
              </div>
            </div>
          </div>
          {reason && (
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              Reason: &ldquo;{reason}&rdquo;
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleApplyClick} className="stock-adjust-form">
          {/* Product selector if not fixed */}
          <div className="form-group">
            <label className="form-label" htmlFor="stock-product-select">
              Target Product <span className="form-label-required">*</span>
            </label>
            <select
              id="stock-product-select"
              className="form-select"
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setError('');
              }}
              disabled={Boolean(targetProduct)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Current: {p.qty} units) – {p.sku || `SKU-${p.id}`}
                </option>
              ))}
            </select>
          </div>

          {/* Operation Selector */}
          <div className="form-group">
            <label className="form-label">Adjustment Type</label>
            <div className="stock-op-selector">
              <button
                type="button"
                className={`op-btn ${operation === 'add' ? 'active' : ''}`}
                onClick={() => {
                  setOperation('add');
                  setError('');
                }}
              >
                <PlusCircle size={18} />
                <span>Receive / Add</span>
              </button>
              <button
                type="button"
                className={`op-btn ${operation === 'remove' ? 'active' : ''}`}
                onClick={() => {
                  setOperation('remove');
                  setError('');
                }}
              >
                <MinusCircle size={18} />
                <span>Dispatch / Remove</span>
              </button>
              <button
                type="button"
                className={`op-btn ${operation === 'set' ? 'active' : ''}`}
                onClick={() => {
                  setOperation('set');
                  setError('');
                }}
              >
                <Sliders size={18} />
                <span>Set Exact Stock</span>
              </button>
            </div>
          </div>

          {/* Quantity Input */}
          <div className="form-group">
            <label className="form-label" htmlFor="stock-amount">
              {operation === 'set' ? 'Exact Stock Count' : 'Units to Adjust'}{' '}
              <span className="form-label-required">*</span>
            </label>
            <input
              id="stock-amount"
              type="number"
              className={`form-input ${error ? 'has-error' : ''}`}
              placeholder="e.g. 10"
              min="0"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
            />
            {error && (
              <span className="form-error" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertCircle size={14} /> {error}
              </span>
            )}
          </div>

          {/* Live Preview Summary Box */}
          {amount !== '' && !isNaN(Number(amount)) && (
            <div className="stock-summary-box">
              <div>
                <span className="form-help">Current Stock</span>
                <p style={{ fontWeight: 700, fontSize: '1.1rem', margin: 0 }}>{currentQty}</p>
              </div>
              <div style={{ color: 'var(--text-muted)' }}>➜</div>
              <div>
                <span className="form-help">Projected New Stock</span>
                <p
                  style={{
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    margin: 0,
                    color: validation.isValid ? 'var(--primary-600)' : 'var(--danger)',
                  }}
                >
                  {validation.isValid ? projectedQty : 'Invalid'}
                </p>
              </div>
            </div>
          )}

          {/* Reason / Reference */}
          <div className="form-group">
            <label className="form-label" htmlFor="stock-reason">
              Reason / Reference Notes (optional)
            </label>
            <input
              id="stock-reason"
              type="text"
              className="form-input"
              placeholder="e.g. Supplier PO #4421, Customer RMA, Physical audit"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </form>
      )}
    </Modal>
  );
};

export default StockManagementModal;
