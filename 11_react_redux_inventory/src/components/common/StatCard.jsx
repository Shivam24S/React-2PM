import React from 'react';

const StatCard = ({
  title,
  value,
  icon,
  iconVariant = 'primary', // 'primary' | 'success' | 'warning' | 'danger' | 'info'
  footerText = null,
  pillText = null,
  pillVariant = 'neutral', // 'success' | 'warning' | 'danger' | 'neutral'
  onClick = null,
}) => {
  return (
    <div
      className="stat-card"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <div className="stat-header">
        <span className="stat-label">{title}</span>
        <div className={`stat-icon-wrapper stat-icon-${iconVariant}`}>
          {icon}
        </div>
      </div>

      <div className="stat-value">{value}</div>

      {(footerText || pillText) && (
        <div className="stat-footer">
          <span>{footerText}</span>
          {pillText && (
            <span className={`stat-pill stat-pill-${pillVariant}`}>
              {pillText}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
