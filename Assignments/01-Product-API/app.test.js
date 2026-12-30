const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('./app');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json', ...options.headers } : options.headers,
  });
  return { status: response.status, body: await response.json() };
}

test('GET /products returns all products', async () => {
  const response = await request('/products');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.count, 3);
});

test('GET /products/:id returns a particular product', async () => {
  const response = await request('/products/1');
  assert.equal(response.status, 200);
  assert.equal(response.body.data.name, 'Laptop');
});

test('GET /products/:id returns a specific error when the ID is not found', async () => {
  const response = await request('/products/999');
  assert.equal(response.status, 404);
  assert.equal(response.body.message, 'Product with ID 999 not found');
});

test('GET /products/category/:category filters products without case sensitivity', async () => {
  const response = await request('/products/category/electronics');
  assert.equal(response.status, 200);
  assert.equal(response.body.count, 2);
});

test('GET /products/category/:category returns a category-specific error', async () => {
  const response = await request('/products/category/Books');
  assert.equal(response.status, 404);
  assert.equal(response.body.message, "No products found in category 'Books'");
});

test('POST, PUT, and DELETE complete the product lifecycle', async () => {
  const created = await request('/products', {
    method: 'POST',
    body: JSON.stringify({ name: 'Keyboard', category: 'Electronics', price: 1800, quantity: 15 }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.id, 4);

  const updated = await request('/products/4', {
    method: 'PUT',
    body: JSON.stringify({ price: 1700, quantity: 20 }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.price, 1700);
  assert.equal(updated.body.data.name, 'Keyboard');

  const deleted = await request('/products/4', { method: 'DELETE' });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.data.id, 4);

  const missing = await request('/products/4');
  assert.equal(missing.status, 404);
});

test('POST rejects incomplete product data', async () => {
  const response = await request('/products', {
    method: 'POST',
    body: JSON.stringify({ name: 'Incomplete Product' }),
  });
  assert.equal(response.status, 400);
  assert.equal(response.body.message, 'Validation failed');
  assert.ok(response.body.errors.includes('category is required'));
});
