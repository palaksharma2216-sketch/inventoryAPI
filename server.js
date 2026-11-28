// server.js - Product Inventory REST API entry point
require('dotenv').config();

const path = require('path');
const express = require('express');

const { connectDatabase } = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- Global middleware ----------
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Routes ----------
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Product Inventory API is running',
    storage: req.app.locals.storage,
  });
});

app.use('/api/products', productRoutes);
app.use('/api', notFound);

// ---------- Error handling (must be last) ----------
app.use(errorHandler);

// ---------- Start ----------
async function startServer() {
  const storage = await connectDatabase(); // 'mongodb' or 'json'
  app.locals.storage = storage;

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Storage mode: ${storage === 'mongodb' ? 'MongoDB' : 'JSON file (data/products.json)'}`);
  });
}

startServer();