// utils/validateProduct.js - Validates and cleans product input
const SKU_REGEX = /^[A-Za-z0-9-]{3,30}$/;

// Convert a value to a number. Returns NaN if it is missing or not numeric.
function toNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

function validateProduct(body = {}) {
  const errors = [];

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const sku = typeof body.sku === 'string' ? body.sku.trim().toUpperCase() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const quantity = toNumber(body.quantity);
  const unitPrice = toNumber(body.unitPrice);

  // Name
  if (!name) {
    errors.push('Product name is required');
  } else if (name.length < 2 || name.length > 100) {
    errors.push('Product name must be 2 to 100 characters');
  }

  // SKU
  if (!sku) {
    errors.push('SKU is required');
  } else if (!SKU_REGEX.test(sku)) {
    errors.push('SKU must be 3 to 30 characters using letters, numbers or hyphens');
  }

  // Category
  if (!category) {
    errors.push('Category is required');
  } else if (category.length > 50) {
    errors.push('Category cannot exceed 50 characters');
  }

  // Quantity: required, whole number, not negative
  if (Number.isNaN(quantity)) {
    errors.push('Quantity is required and must be a number');
  } else if (!Number.isInteger(quantity)) {
    errors.push('Quantity must be a whole number');
  } else if (quantity < 0) {
    errors.push('Quantity cannot be negative');
  }

  // Unit price: required, valid number, not negative
  if (Number.isNaN(unitPrice) || !Number.isFinite(unitPrice)) {
    errors.push('Unit price is required and must be a valid number');
  } else if (unitPrice < 0) {
    errors.push('Unit price cannot be negative');
  }

  return {
    errors,
    data: { name, sku, category, quantity, unitPrice },
  };
}

module.exports = { validateProduct };