// Form and Data Validation Utilities

/**
 * Validate product form input
 * @param {Object} input - form values
 * @param {Array} existingProducts - current product list in store
 * @param {string|number|null} currentProductId - ID being edited if any
 * @returns {{ isValid: boolean, errors: Object }}
 */
export const validateProductInput = (input, existingProducts = [], currentProductId = null) => {
  const errors = {};

  // Name validation
  if (!input.name || !input.name.trim()) {
    errors.name = 'Product name is required';
  } else if (input.name.trim().length < 2) {
    errors.name = 'Product name must be at least 2 characters';
  }

  // Category validation
  if (!input.category || !input.category.trim()) {
    errors.category = 'Category is required';
  }

  // Quantity validation
  if (input.qty === undefined || input.qty === null || input.qty === '') {
    errors.qty = 'Quantity is required';
  } else if (isNaN(Number(input.qty))) {
    errors.qty = 'Quantity must be a valid number';
  } else if (Number(input.qty) < 0) {
    errors.qty = 'Quantity cannot be negative';
  } else if (!Number.isInteger(Number(input.qty))) {
    errors.qty = 'Quantity must be an integer';
  }

  // Purchase Price validation
  const purchasePriceVal = input.purchasePrice !== undefined && input.purchasePrice !== ''
    ? input.purchasePrice
    : input.price;

  if (purchasePriceVal === undefined || purchasePriceVal === null || purchasePriceVal === '') {
    errors.purchasePrice = 'Purchase price is required';
  } else if (isNaN(Number(purchasePriceVal))) {
    errors.purchasePrice = 'Purchase price must be a valid number';
  } else if (Number(purchasePriceVal) < 0) {
    errors.purchasePrice = 'Purchase price cannot be negative';
  }

  // Selling Price validation (optional but if provided must be non-negative)
  if (input.sellingPrice !== undefined && input.sellingPrice !== null && input.sellingPrice !== '') {
    if (isNaN(Number(input.sellingPrice))) {
      errors.sellingPrice = 'Selling price must be a valid number';
    } else if (Number(input.sellingPrice) < 0) {
      errors.sellingPrice = 'Selling price cannot be negative';
    }
  }

  // Minimum stock level validation (optional, defaults to 5)
  if (input.minStock !== undefined && input.minStock !== null && input.minStock !== '') {
    if (isNaN(Number(input.minStock))) {
      errors.minStock = 'Minimum stock must be a valid number';
    } else if (Number(input.minStock) < 0) {
      errors.minStock = 'Minimum stock cannot be negative';
    }
  }

  // SKU validation (if provided, must be unique across other products)
  if (input.sku && input.sku.trim()) {
    const trimmedSku = input.sku.trim().toUpperCase();
    const isDuplicate = existingProducts.some((p) => {
      if (currentProductId && String(p.id) === String(currentProductId)) {
        return false;
      }
      return p.sku && p.sku.trim().toUpperCase() === trimmedSku;
    });

    if (isDuplicate) {
      errors.sku = `SKU "${trimmedSku}" is already assigned to another product`;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate stock adjustment
 * @param {Object} params
 * @param {number} currentQty
 * @param {'add'|'remove'|'set'} operation
 * @param {number|string} amount
 * @returns {{ isValid: boolean, error?: string, newQty?: number }}
 */
export const validateStockAdjustment = (currentQty, operation, amount) => {
  const numAmount = Number(amount);

  if (isNaN(numAmount)) {
    return { isValid: false, error: 'Please enter a valid numeric amount' };
  }

  if (numAmount < 0) {
    return { isValid: false, error: 'Amount cannot be negative' };
  }

  let newQty = currentQty;

  if (operation === 'add') {
    if (numAmount <= 0) {
      return { isValid: false, error: 'Quantity to add must be greater than zero' };
    }
    newQty = currentQty + numAmount;
  } else if (operation === 'remove') {
    if (numAmount <= 0) {
      return { isValid: false, error: 'Quantity to remove must be greater than zero' };
    }
    if (numAmount > currentQty) {
      return {
        isValid: false,
        error: `Cannot remove ${numAmount} units. Available stock is only ${currentQty} units.`,
      };
    }
    newQty = currentQty - numAmount;
  } else if (operation === 'set') {
    if (numAmount < 0) {
      return { isValid: false, error: 'Stock quantity cannot be negative' };
    }
    newQty = numAmount;
  } else {
    return { isValid: false, error: 'Invalid stock operation' };
  }

  return { isValid: true, newQty };
};
