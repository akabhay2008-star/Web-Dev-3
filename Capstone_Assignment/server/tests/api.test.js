const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = require('../app');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Address = require('../models/Address');
const Order = require('../models/Order');
const Review = require('../models/Review');

let server;
let baseUrl;
let adminToken;
let customerToken;
let categoryId;
let productId;
let outOfStockProductId;
let addressId;

const api = async (endpoint, options = {}) => {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  return { status: res.status, data };
};

test.before(async () => {
  const baseUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/auracart_capstone';
  const testUri = baseUri.replace(/\/([^/?]+)(\?|$)/, '/auracart_capstone_test$2');
  await mongoose.connect(testUri);

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Address.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const salt = await bcrypt.genSalt(10);
  const adminHash = await bcrypt.hash('Admin@123', salt);
  await User.create({
    name: 'Test Admin',
    email: 'admin@test.com',
    passwordHash: adminHash,
    role: 'admin',
  });

  server = app.listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('1. Health check responds with 200 OK', async () => {
  const res = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.data.success, true);
});

test('2. Auth flow: register customer, reject duplicate, login admin & customer, reject invalid auth', async () => {
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Customer',
      email: 'customer@test.com',
      password: 'Password123',
    }),
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.data.user.role, 'customer');
  assert.equal(reg.data.user.passwordHash, undefined);
  customerToken = reg.data.token;

  const dup = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Duplicate',
      email: 'customer@test.com',
      password: 'Password123',
    }),
  });
  assert.equal(dup.status, 409);

  const unauth = await api('/api/auth/me');
  assert.equal(unauth.status, 401);

  const adminLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@test.com', password: 'Admin@123' }),
  });
  assert.equal(adminLogin.status, 200);
  adminToken = adminLogin.data.token;

  const badLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'customer@test.com', password: 'wrong' }),
  });
  assert.equal(badLogin.status, 401);
});

test('3. RBAC enforcement & Admin Category/Product CRUD with validation', async () => {
  // Customer cannot create category
  const forbiddenCat = await api('/api/categories', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ name: 'Unauthorized Cat' }),
  });
  assert.equal(forbiddenCat.status, 403);

  // Admin creates category
  const catRes = await api('/api/categories', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ name: 'Electronics', description: 'Tech gadgets' }),
  });
  assert.equal(catRes.status, 201);
  categoryId = catRes.data.category._id;

  // Reject negative price
  const badProd = await api('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: 'Invalid Price Item',
      description: 'Should be rejected by validator',
      price: -50,
      stock: 5,
      categoryId,
      images: ['/uploads/seed/test.svg'],
    }),
  });
  assert.equal(badProd.status, 400);

  // Admin creates valid in-stock & out-of-stock products
  const prodRes = await api('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: 'Studio Headphones',
      description: 'Crisp wireless studio headphones',
      price: 2000,
      stock: 5,
      categoryId,
      images: ['/uploads/seed/headphones.svg'],
      variants: [{ size: 'Standard', color: 'Black' }],
    }),
  });
  assert.equal(prodRes.status, 201);
  productId = prodRes.data.product._id;

  const oosRes = await api('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      name: 'Sold Out Item',
      description: 'Currently out of stock item',
      price: 500,
      stock: 0,
      categoryId,
      images: ['/uploads/seed/oos.svg'],
    }),
  });
  assert.equal(oosRes.status, 201);
  outOfStockProductId = oosRes.data.product._id;

  // Cannot delete category that has products
  const delCat = await api(`/api/categories/${categoryId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(delCat.status, 400);

  // Invalid product ID format returns 400
  const badId = await api('/api/products/not-an-id');
  assert.equal(badId.status, 400);
});

test('4. Cart, Wishlist, Reviews & Address management', async () => {
  // Out-of-stock product cannot be added to cart
  const oosAdd = await api('/api/cart', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ productId: outOfStockProductId, quantity: 1 }),
  });
  assert.equal(oosAdd.status, 400);

  // Exceeding stock rejected
  const overAdd = await api('/api/cart', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ productId, quantity: 10 }),
  });
  assert.equal(overAdd.status, 400);

  // Valid add to cart (2 units * 2000 = 4000 subtotal, free shipping, 10% tax = 400, total = 4400)
  const addCart = await api('/api/cart', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({
      productId,
      quantity: 2,
      variant: { size: 'Standard', color: 'Black' },
    }),
  });
  assert.equal(addCart.status, 200);
  assert.equal(addCart.data.summary.subtotal, 4000);
  assert.equal(addCart.data.summary.shipping, 0);
  assert.equal(addCart.data.summary.tax, 400);
  assert.equal(addCart.data.summary.total, 4400);

  // Wishlist add & remove
  const addWish = await api('/api/wishlist', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ productId }),
  });
  assert.equal(addWish.status, 200);
  assert.equal(addWish.data.products.length, 1);

  const remWish = await api(`/api/wishlist/${productId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(remWish.status, 200);
  assert.equal(remWish.data.products.length, 0);

  // Review submission updates averageRating
  const revRes = await api(`/api/products/${productId}/reviews`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ rating: 5, comment: 'Great build quality!' }),
  });
  assert.equal(revRes.status, 201);

  const prodAfterRev = await api(`/api/products/${productId}`);
  assert.equal(prodAfterRev.data.product.averageRating, 5);
  assert.equal(prodAfterRev.data.product.numReviews, 1);

  // Save delivery address
  const addrRes = await api('/api/addresses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({
      fullName: 'Test Customer',
      phone: '9876543210',
      line1: '10 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
    }),
  });
  assert.equal(addrRes.status, 201);
  assert.equal(addrRes.data.address.isDefault, true);
  addressId = addrRes.data.address._id;
});

test('5. Checkout, Mock Payment Failure & Success, Atomic Stock, Cancel & Admin Stats', async () => {
  // Create order
  const orderRes = await api('/api/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ addressId }),
  });
  assert.equal(orderRes.status, 201);
  const orderId = orderRes.data.order._id;

  // Simulate Test Payment Failure -> stock remains 5, cart remains intact
  const failRes = await api(`/api/orders/${orderId}/pay`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ simulateOutcome: 'failure' }),
  });
  assert.equal(failRes.status, 200);
  assert.equal(failRes.data.paymentSuccess, false);
  assert.equal(failRes.data.order.paymentStatus, 'failed');

  // Retry & Simulate Test Payment Success -> stock drops from 5 to 3, cart cleared
  const okRes = await api(`/api/orders/${orderId}/pay`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${customerToken}` },
    body: JSON.stringify({ simulateOutcome: 'success' }),
  });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.data.paymentSuccess, true);
  assert.equal(okRes.data.order.paymentStatus, 'paid');

  const prodAfterPay = await api(`/api/products/${productId}`);
  assert.equal(prodAfterPay.data.product.stock, 3);

  const cartAfterPay = await api('/api/cart', {
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(cartAfterPay.data.items.length, 0);

  // Admin stats reflects paid revenue (4400)
  const statsRes = await api('/api/admin/stats', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(statsRes.status, 200);
  assert.equal(statsRes.data.stats.totalRevenue, 4400);
  assert.equal(statsRes.data.stats.totalOrders, 1);

  // Customer cancels Placed order -> stock restored back to 5, payment refunded
  const cancelRes = await api(`/api/orders/${orderId}/cancel`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(cancelRes.status, 200);
  assert.equal(cancelRes.data.order.orderStatus, 'Cancelled');
  assert.equal(cancelRes.data.order.paymentStatus, 'refunded');

  const prodAfterCancel = await api(`/api/products/${productId}`);
  assert.equal(prodAfterCancel.data.product.stock, 5);
});
