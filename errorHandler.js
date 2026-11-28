// middleware/errorHandler.js - Handles unknown routes and all errors in one place
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);

  // Malformed JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON in request body' });
  }

  // Invalid ID format reaching Mongoose
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format' });
  }

  // Duplicate key (SKU) caught by MongoDB
  if (err.code === 11000) {
    return res.status(400).json({ success: false, message: 'A product with this SKU already exists' });
  }

  const status = err.status || 500;
  const message = status >= 500 ? 'Internal server error. Please try again.' : err.message;
  res.status(status).json({ success: false, message });
}

module.exports = { notFound, errorHandler };