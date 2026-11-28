// repositories/jsonStore.js - Simple JSON file storage (used when MongoDB is not configured)
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'products.json');

// Read all products (returns [] if the file does not exist yet)
async function readAll() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return raw.trim() ? JSON.parse(raw) : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

// Save all products to the file
async function writeAll(products) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(products, null, 2));
}

// 24 hex characters, the same format MongoDB uses for ObjectIds
function newId() {
  return crypto.randomBytes(12).toString('hex');
}

async function findAll() {
  const products = await readAll();
  return products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function findById(id) {
  const products = await readAll();
  return products.find((p) => p._id === id) || null;
}

async function findBySku(sku, excludeId) {
  const products = await readAll();
  return products.find((p) => p.sku === sku && p._id !== excludeId) || null;
}

async function create(data) {
  const products = await readAll();
  const now = new Date().toISOString();
  const product = { _id: newId(), ...data, createdAt: now, updatedAt: now };
  products.push(product);
  await writeAll(products);
  return product;
}

async function update(id, data) {
  const products = await readAll();
  const index = products.findIndex((p) => p._id === id);
  if (index === -1) return null;

  products[index] = {
    ...products[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(products);
  return products[index];
}

async function remove(id) {
  const products = await readAll();
  const index = products.findIndex((p) => p._id === id);
  if (index === -1) return false;

  products.splice(index, 1);
  await writeAll(products);
  return true;
}

module.exports = { findAll, findById, findBySku, create, update, remove };