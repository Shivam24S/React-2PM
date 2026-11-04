import React, { useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  clearActivities,
  setActivitySearch,
  setActivityTypeFilter,
} from '../../features/activity/activitySlice';
import Button from '../common/Button';
import Modal from '../common/Modal';
import {
  History,
  Search,
  X,
  PlusCircle,
  Edit,
  Trash2,
  TrendingUp,
  TrendingDown,
  Sliders,
  Upload,
  Calendar,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

const ActivityHistory = () => {
  const dispatch = useDispatch();
  const activities = useSelector((state) => state.activity.activities);
  const searchQuery = useSelector((state) => state.activity.searchQuery);
  const selectedType = useSelector((state) => state.activity.selectedType);

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Available activity types
  const activityTypes = [
    { label: 'All Activities', value: 'ALL' },
    { label: 'Product Added', value: 'Product Added' },
    { label: 'Product Updated', value: 'Product Updated' },
    { label: 'Product Deleted', value: 'Product Deleted' },
    { label: 'Stock Increased', value: 'Stock Increased' },
    { label: 'Stock Decreased', value: 'Stock Decreased' },
    { label: 'Stock Adjusted', value: 'Stock Adjusted' },
    { label: 'Imported Products', value: 'Imported Products' },
  ];

  const filteredActivities = useMemo(() => {
    let result = [...activities];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter((a) => {
        const prodMatch = a.productName && a.productName.toLowerCase().includes(q);
        const descMatch = a.description && a.description.toLowerCase().includes(q);
        const idMatch = a.id && a.id.toLowerCase().includes(q);
        return prodMatch || descMatch || idMatch;
      });
    }

    if (selectedType !== 'ALL') {
      result = result.filter((a) => a.type === selectedType);
    }

    return result;
  }, [activities, searchQuery, selectedType]);

  const getActivityIcon = (type) => {
    switch (type) {
      case 'Product Added':
        return <PlusCircle size={16} color="var(--success)" />;
      case 'Product Updated':
        return <Edit size={16} color="var(--info)" />;
      case 'Product Deleted':
        return <Trash2 size={16} color="var(--danger)" />;
      case 'Stock Increased':
        return <TrendingUp size={16} color="var(--success)" />;
      case 'Stock Decreased':
        return <TrendingDown size={16} color="var(--danger)" />;
      case 'Stock Adjusted':
        return <Sliders size={16} color="#8b5cf6" />;
      case 'Imported Products':
        return <Upload size={16} color="var(--primary-600)" />;
      default:
        return <History size={16} color="var(--text-secondary)" />;
    }
  };

  const getActivityPillClass = (type) => {
    switch (type) {
      case 'Product Added':
      case 'Stock Increased':
        return 'stat-pill-success';
      case 'Product Deleted':
      case 'Stock Decreased':
        return 'stat-pill-danger';
      case 'Stock Adjusted':
      case 'Imported Products':
        return 'stat-pill-neutral';
      default:
        return 'stat-pill-neutral';
    }
  };

  const handleClearAll = () => {
    dispatch(clearActivities());
    setShowClearConfirm(false);
  };

  return (
    <div className="inventory-page">
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>Inventory Activity Log</h1>
          <p>
            Audit trail of all product creations, modifications, stock level adjustments, and shipments.
          </p>
        </div>

        <div className="page-actions">
          {activities.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={() => setShowClearConfirm(true)}
            >
              Clear Log History
            </Button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-card">
        <div className="filter-row-top">
          {/* Search Box */}
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search by product name, description, or activity ID..."
              value={searchQuery}
              onChange={(e) => dispatch(setActivitySearch(e.target.value))}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => dispatch(setActivitySearch(''))}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Activity Type Dropdown */}
          <div className="filter-item">
            <select
              className="form-select"
              value={selectedType}
              onChange={(e) => dispatch(setActivityTypeFilter(e.target.value))}
              style={{ width: 'auto', minWidth: '170px' }}
            >
              {activityTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {(searchQuery || selectedType !== 'ALL') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                dispatch(setActivitySearch(''));
                dispatch(setActivityTypeFilter('ALL'));
              }}
            >
              Reset Filter
            </Button>
          )}
        </div>
      </div>

      {/* Activity List */}
      <div className="activity-card">
        {filteredActivities.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <History size={28} />
            </div>
            <h3>No Activity Records Found</h3>
            <p>
              {activities.length === 0
                ? 'No inventory activities recorded yet. Actions like adding products and adjusting stock will appear here.'
                : 'No activities match your current filter search.'}
            </p>
          </div>
        ) : (
          <div>
            {filteredActivities.map((item) => (
              <div key={item.id} className="activity-item">
                <div
                  className="activity-icon-pill"
                  style={{
                    backgroundColor: 'var(--bg-surface-secondary)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  {getActivityIcon(item.type)}
                </div>

                <div className="activity-details">
                  <div className="activity-meta-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="activity-title">{item.productName}</span>
                      <span className={`stat-pill ${getActivityPillClass(item.type)}`}>
                        {item.type}
                      </span>
                      {item.change && (
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            color: item.change.startsWith('+') ? 'var(--success)' : 'var(--danger)',
                          }}
                        >
                          {item.change} units
                        </span>
                      )}
                    </div>

                    <div className="activity-time" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={12} />
                      <span>{new Date(item.timestamp).toLocaleString()}</span>
                    </div>
                  </div>

                  <p className="activity-desc">{item.description}</p>

                  {(item.prevQty !== null || item.newQty !== null) && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      Stock Transition:{' '}
                      <strong>{item.prevQty !== null ? item.prevQty : '–'}</strong> units ➜{' '}
                      <strong>{item.newQty !== null ? item.newQty : '–'}</strong> units
                      <span style={{ marginLeft: 8, fontFamily: 'monospace' }}>({item.id})</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clear Confirmation Modal */}
      <Modal
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        size="sm"
        icon={<AlertTriangle size={20} color="#ef4444" />}
        title="Clear Activity History?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowClearConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClearAll}>
              Clear History
            </Button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Are you sure you want to clear all {activities.length} activity audit log records?
        </p>
      </Modal>
    </div>
  );
};

export default ActivityHistory;
