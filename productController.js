// controllers/productController.js - Business logic for each endpoint
const repo = require('../repositories/productRepository');
const { validateProduct } = require('../utils/validateProduct');

// A valid ID is 24 hexadecimal characters (MongoDB ObjectId format)
const ID_REGEX = /^[a-fA-F0-9]{24}$/;

// ---------- GET /api/products ----------
exports.getAllProducts = async (req, res, next) => {
  try {
    const products = await repo.findAll();
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};

// ---------- GET /api/products/:id ----------
exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ID_REGEX.test(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }

    const product = await repo.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// ---------- POST /api/products ----------
exports.createProduct = async (req, res, next) => {
  try {
    const { errors, data } = validateProduct(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const duplicate = await repo.findBySku(data.sku);
    if (duplicate) {
      return res.status(400).json({ success: false, message: `SKU "${data.sku}" already exists` });
    }

    const product = await repo.create(data);
    res.status(201).json({ success: true, message: 'Product created successfully', data: product });
  } catch (err) {
    next(err);
  }
};

// ---------- PUT /api/products/:id ----------
exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ID_REGEX.test(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }

    const { errors, data } = validateProduct(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const existing = await repo.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // The SKU may stay the same for this product, but not match another product
    const duplicate = await repo.findBySku(data.sku, id);
    if (duplicate) {
      return res.status(400).json({ success: false, message: `SKU "${data.sku}" already exists` });
    }

    const updated = await repo.update(id, data);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, message: 'Product updated successfully', data: updated });
  } catch (err) {
    next(err);
  }
};

// ---------- DELETE /api/products/:id ----------
exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ID_REGEX.test(id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }

    const deleted = await repo.remove(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
};