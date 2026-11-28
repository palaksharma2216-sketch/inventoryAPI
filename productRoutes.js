// routes/productRoutes.js - Maps URLs to controller functions
const express = require('express');
const controller = require('../controllers/productController');

const router = express.Router();

// GET  /api/products       -> list all products
// POST /api/products       -> add a product
router.route('/')
  .get(controller.getAllProducts)
  .post(controller.createProduct);

// GET    /api/products/:id -> get one product
// PUT    /api/products/:id -> update a product
// DELETE /api/products/:id -> delete a product
router.route('/:id')
  .get(controller.getProductById)
  .put(controller.updateProduct)
  .delete(controller.deleteProduct);

module.exports = router;