import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeNotification } from '../../features/preferences/preferencesSlice';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastItem = ({ notification, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, 4500);

    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle2 size={18} color="#10b981" />;
      case 'error':
        return <AlertCircle size={18} color="#ef4444" />;
      case 'warning':
        return <AlertTriangle size={18} color="#f59e0b" />;
      default:
        return <Info size={18} color="#3b82f6" />;
    }
  };

  return (
    <div className={`toast-item toast-${notification.type}`} role="alert">
      <div className="toast-icon">{getIcon()}</div>
      <div className="toast-content">
        {notification.title && <div className="toast-title">{notification.title}</div>}
        <div className="toast-message">{notification.message}</div>
      </div>
      <button
        type="button"
        className="toast-close"
        onClick={() => onDismiss(notification.id)}
        aria-label="Close notification"
      >
        <X size={15} />
      </button>
    </div>
  );
};

const NotificationContainer = () => {
  const notifications = useSelector((state) => state.preferences.notifications);
  const dispatch = useDispatch();

  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {notifications.map((n) => (
        <ToastItem
          key={n.id}
          notification={n}
          onDismiss={(id) => dispatch(removeNotification(id))}
        />
      ))}
    </div>
  );
};

export default NotificationContainer;
