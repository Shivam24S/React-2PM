import React from 'react';

const Button = ({
  children,
  type = 'button',
  variant = 'secondary', // 'primary' | 'secondary' | 'outline' | 'danger' | 'danger-outline' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg'
  icon = null,
  iconRight = null,
  disabled = false,
  loading = false,
  className = '',
  onClick,
  ...props
}) => {
  const variantClass = `btn-${variant}`;
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : '';

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`btn ${variantClass} ${sizeClass} ${className}`.trim()}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <span className="spinner" style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
      ) : (
        icon && <span className="btn-icon">{icon}</span>
      )}
      {children}
      {!loading && iconRight && <span className="btn-icon-right">{iconRight}</span>}
    </button>
  );
};

export default Button;
