// public/script.js - Dashboard logic: load, add, edit, delete, search and statistics
const API_URL = '/api/products';
const LOW_STOCK_LIMIT = 5;

let products = [];
let editingId = null;

const $ = (selector) => document.querySelector(selector);

const form = $('#productForm');
const tableBody = $('#productTableBody');
const searchInput = $('#searchInput');
const submitBtn = $('#submitBtn');
const cancelBtn = $('#cancelBtn');
const formTitle = $('#formTitle');

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

// Prevents product text from being read as HTML
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[char]));
}

// Shows a success or error message in the corner
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  $('#toastContainer').appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// Calls the API and returns the JSON response, or throws the server's error message
async function request(url, method = 'GET', body) {
  const options = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) options.body = JSON.stringify(body);

  const response = await fetch(url, options);

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.errors?.join(' • ') || data.message || `Request failed (${response.status})`);
  }
  return data;
}

// ---------- Load and display ----------
async function loadProducts() {
  try {
    const result = await request(API_URL);
    products = result.data;
    render();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadServerStatus() {
  try {
    const result = await request('/api/health');
    $('#storageBadge').textContent =
      result.storage === 'mongodb' ? 'Storage: MongoDB' : 'Storage: JSON file';
  } catch {
    $('#storageBadge').textContent = 'Server offline';
  }
}

function renderStats() {
  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);
  const totalValue = products.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
  const lowStock = products.filter((p) => p.quantity <= LOW_STOCK_LIMIT).length;
  const categories = new Set(products.map((p) => p.category.toLowerCase())).size;

  $('#statTotal').textContent = products.length;
  $('#statUnits').textContent = totalUnits.toLocaleString('en-IN');
  $('#statValue').textContent = currency.format(totalValue);
  $('#statLow').textContent = lowStock;
  $('#statCategories').textContent = categories;
}

function render() {
  renderStats();

  const term = searchInput.value.trim().toLowerCase();
  const filtered = products.filter((p) =>
    [p.name, p.sku, p.category].some((field) => String(field).toLowerCase().includes(term))
  );

  $('#searchCount').textContent = `Showing ${filtered.length} of ${products.length} products`;

  if (filtered.length === 0) {
    const message = products.length
      ? 'No products match your search.'
      : 'No products yet. Add your first product using the form.';
    tableBody.innerHTML = `<tr><td colspan="7" class="empty">${message}</td></tr>`;
    return;
  }

  tableBody.innerHTML = filtered
    .map((p) => {
      const isLow = p.quantity <= LOW_STOCK_LIMIT;
      return `
        <tr>
          <td><strong>${escapeHtml(p.name)}</strong></td>
          <td><code>${escapeHtml(p.sku)}</code></td>
          <td>${escapeHtml(p.category)}</td>
          <td><span class="qty ${isLow ? 'low' : ''}">${escapeHtml(p.quantity)}</span></td>
          <td>${currency.format(p.unitPrice)}</td>
          <td>${currency.format(p.quantity * p.unitPrice)}</td>
          <td class="actions">
            <button class="btn btn-edit btn-sm" data-action="edit" data-id="${escapeHtml(p._id)}">Edit</button>
            <button class="btn btn-delete btn-sm" data-action="delete" data-id="${escapeHtml(p._id)}">Delete</button>
          </td>
        </tr>`;
    })
    .join('');
}

// ---------- Form: add or edit ----------
function resetForm() {
  form.reset();
  editingId = null;
  formTitle.textContent = 'Add New Product';
  submitBtn.textContent = 'Add Product';
  cancelBtn.hidden = true;
}

function startEdit(id) {
  const product = products.find((p) => p._id === id);
  if (!product) return;

  editingId = id;
  $('#name').value = product.name;
  $('#sku').value = product.sku;
  $('#category').value = product.category;
  $('#quantity').value = product.quantity;
  $('#unitPrice').value = product.unitPrice;

  formTitle.textContent = 'Edit Product';
  submitBtn.textContent = 'Update Product';
  cancelBtn.hidden = false;

  window.scrollTo({ top: 0, behavior: 'smooth' });
  $('#name').focus();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  // Empty number fields are sent as '' so the server reports "required"
  const body = {
    name: $('#name').value,
    sku: $('#sku').value,
    category: $('#category').value,
    quantity: $('#quantity').value === '' ? '' : Number($('#quantity').value),
    unitPrice: $('#unitPrice').value === '' ? '' : Number($('#unitPrice').value),
  };

  submitBtn.disabled = true;

  try {
    if (editingId) {
      await request(`${API_URL}/${editingId}`, 'PUT', body);
      showToast('Product updated successfully');
    } else {
      await request(API_URL, 'POST', body);
      showToast('Product added successfully');
    }
    resetForm();
    await loadProducts();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener('click', resetForm);

// ---------- Table actions (event delegation) ----------
async function deleteProduct(id) {
  const product = products.find((p) => p._id === id);
  const label = product ? product.name : 'this product';

  if (!confirm(`Delete "${label}"? This cannot be undone.`)) return;

  try {
    await request(`${API_URL}/${id}`, 'DELETE');
    showToast('Product deleted successfully');
    if (editingId === id) resetForm();
    await loadProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

tableBody.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === 'edit') startEdit(id);
  if (action === 'delete') deleteProduct(id);
});

// ---------- Search ----------
searchInput.addEventListener('input', render);

// ---------- Start ----------
resetForm();
loadServerStatus();
loadProducts();