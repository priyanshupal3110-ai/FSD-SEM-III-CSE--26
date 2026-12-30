const express = require('express');

const app = express();

// Parse incoming requests containing JSON data.
app.use(express.json());

// In-memory data store. Data resets whenever the application restarts.
let products = [
  { id: 1, name: 'Laptop', category: 'Electronics', price: 55000, quantity: 10 },
  { id: 2, name: 'Headphones', category: 'Electronics', price: 2500, quantity: 25 },
  { id: 3, name: 'Office Chair', category: 'Furniture', price: 7500, quantity: 8 },
];

let nextId = 4;

function validateProduct(product, isUpdate = false) {
  const errors = [];
  const requiredFields = ['name', 'category', 'price', 'quantity'];

  if (!isUpdate) {
    requiredFields.forEach((field) => {
      if (product[field] === undefined || product[field] === null || product[field] === '') {
        errors.push(`${field} is required`);
      }
    });
  }

  if (product.name !== undefined && (typeof product.name !== 'string' || !product.name.trim())) {
    errors.push('name must be a non-empty string');
  }

  if (
    product.category !== undefined
    && (typeof product.category !== 'string' || !product.category.trim())
  ) {
    errors.push('category must be a non-empty string');
  }

  if (
    product.price !== undefined
    && (typeof product.price !== 'number' || !Number.isFinite(product.price) || product.price < 0)
  ) {
    errors.push('price must be a non-negative number');
  }

  if (
    product.quantity !== undefined
    && (!Number.isInteger(product.quantity) || product.quantity < 0)
  ) {
    errors.push('quantity must be a non-negative integer');
  }

  return errors;
}

function parseProductId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /products/category/:category - filter products by category.
// This route is declared before /products/:id so "category" is not treated as an ID.
app.get('/products/category/:category', (req, res) => {
  const requestedCategory = req.params.category.trim().toLowerCase();
  const matchingProducts = products.filter(
    (product) => product.category.toLowerCase() === requestedCategory,
  );

  if (matchingProducts.length === 0) {
    return res.status(404).json({
      success: false,
      message: `No products found in category '${req.params.category}'`,
    });
  }

  return res.status(200).json({
    success: true,
    count: matchingProducts.length,
    data: matchingProducts,
  });
});

// GET /products - display all products.
app.get('/products', (req, res) => {
  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });
});

// GET /products/:id - display one product.
app.get('/products/:id', (req, res) => {
  const id = parseProductId(req.params.id);

  if (id === null) {
    return res.status(400).json({ success: false, message: 'Product ID must be a positive integer' });
  }

  const product = products.find((item) => item.id === id);

  if (!product) {
    return res.status(404).json({ success: false, message: `Product with ID ${id} not found` });
  }

  return res.status(200).json({ success: true, data: product });
});

// POST /products - add a new product.
app.post('/products', (req, res) => {
  const errors = validateProduct(req.body);

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  const newProduct = {
    id: nextId,
    name: req.body.name.trim(),
    category: req.body.category.trim(),
    price: req.body.price,
    quantity: req.body.quantity,
  };

  nextId += 1;
  products.push(newProduct);

  return res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: newProduct,
  });
});

// PUT /products/:id - update an existing product.
app.put('/products/:id', (req, res) => {
  const id = parseProductId(req.params.id);

  if (id === null) {
    return res.status(400).json({ success: false, message: 'Product ID must be a positive integer' });
  }

  const productIndex = products.findIndex((item) => item.id === id);

  if (productIndex === -1) {
    return res.status(404).json({ success: false, message: `Product with ID ${id} not found` });
  }

  const allowedFields = ['name', 'category', 'price', 'quantity'];
  const updates = Object.fromEntries(
    Object.entries(req.body).filter(([key]) => allowedFields.includes(key)),
  );

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least one of: name, category, price, or quantity',
    });
  }

  const errors = validateProduct(updates, true);
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  if (updates.name !== undefined) updates.name = updates.name.trim();
  if (updates.category !== undefined) updates.category = updates.category.trim();

  products[productIndex] = { ...products[productIndex], ...updates };

  return res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: products[productIndex],
  });
});

// DELETE /products/:id - delete a product.
app.delete('/products/:id', (req, res) => {
  const id = parseProductId(req.params.id);

  if (id === null) {
    return res.status(400).json({ success: false, message: 'Product ID must be a positive integer' });
  }

  const productIndex = products.findIndex((item) => item.id === id);

  if (productIndex === -1) {
    return res.status(404).json({ success: false, message: `Product with ID ${id} not found` });
  }

  const [deletedProduct] = products.splice(productIndex, 1);

  return res.status(200).json({
    success: true,
    message: 'Product deleted successfully',
    data: deletedProduct,
  });
});

// Return JSON for unknown endpoints.
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Handle invalid JSON and other unexpected errors.
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ success: false, message: 'Invalid JSON data' });
  }

  console.error(error);
  return res.status(500).json({ success: false, message: 'Internal server error' });
});

module.exports = app;
