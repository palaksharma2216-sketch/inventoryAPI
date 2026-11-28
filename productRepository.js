// repositories/productRepository.js - Uses MongoDB when connected, otherwise the JSON file
const mongoose = require('mongoose');
const Product = require('../models/Product');
const jsonStore = require('./jsonStore');

// MongoDB is used only when its connection is open (readyState 1)
const usingMongo = () => mongoose.connection.readyState === 1;

// Remove Mongoose's internal __v field from results
function clean(obj) {
  if (!obj) return null;
  const { __v, ...rest } = obj;
  return rest;
}

async function findAll() {
  if (usingMongo()) {
    const docs = await Product.find().sort({ createdAt: -1 }).lean();
    return docs.map(clean);
  }
  return jsonStore.findAll();
}

async function findById(id) {
  if (usingMongo()) {
    return clean(await Product.findById(id).lean());
  }
  return jsonStore.findById(id);
}

async function findBySku(sku, excludeId) {
  if (usingMongo()) {
    const query = { sku };
    if (excludeId) query._id = { $ne: excludeId };
    return clean(await Product.findOne(query).lean());
  }
  return jsonStore.findBySku(sku, excludeId);
}

async function create(data) {
  if (usingMongo()) {
    const doc = await Product.create(data);
    return clean(doc.toObject());
  }
  return jsonStore.create(data);
}

async function update(id, data) {
  if (usingMongo()) {
    const doc = await Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
    return clean(doc);
  }
  return jsonStore.update(id, data);
}

async function remove(id) {
  if (usingMongo()) {
    const doc = await Product.findByIdAndDelete(id);
    return Boolean(doc);
  }
  return jsonStore.remove(id);
}

module.exports = { findAll, findById, findBySku, create, update, remove };