# Assignment 1: Product Management REST API

A complete REST API built with Node.js and Express.js. It supports creating, reading, updating, deleting, and filtering products.

## Product fields

| Field | Type | Rules |
|---|---|---|
| `id` | Integer | Automatically generated |
| `name` | String | Required and non-empty |
| `category` | String | Required and non-empty |
| `price` | Number | Required and cannot be negative |
| `quantity` | Integer | Required and cannot be negative |

## How to run

1. Install Node.js 18 or newer.
2. Open a terminal in this project folder.
3. Install the dependency:

   ```bash
   npm install
   ```

4. Start the API:

   ```bash
   npm start
   ```

5. The server will run at `http://localhost:3000`.

The products are stored in memory, so changes reset when the server restarts.

## API routes

| Method | Route | Operation |
|---|---|---|
| GET | `/products` | Display all products |
| GET | `/products/:id` | Display a particular product |
| POST | `/products` | Add a new product |
| PUT | `/products/:id` | Update an existing product |
| DELETE | `/products/:id` | Delete a product |
| GET | `/products/category/:category` | Filter products by category |

## Example requests

### Display all products

```bash
curl http://localhost:3000/products
```

### Display one product

```bash
curl http://localhost:3000/products/1
```

### Add a product

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Mouse","category":"Electronics","price":900,"quantity":30}'
```

Example JSON body for Postman:

```json
{
  "name": "Mouse",
  "category": "Electronics",
  "price": 900,
  "quantity": 30
}
```

### Update a product

```bash
curl -X PUT http://localhost:3000/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price":52000,"quantity":12}'
```

Only the fields that need to change have to be sent.

### Delete a product

```bash
curl -X DELETE http://localhost:3000/products/1
```

### Filter by category

```bash
curl http://localhost:3000/products/category/Electronics
```

Category matching is case-insensitive.

## HTTP status codes

- `200 OK`: GET, PUT, or DELETE completed successfully.
- `201 Created`: A product was created successfully.
- `400 Bad Request`: Invalid ID, invalid JSON, or invalid/missing product data.
- `404 Not Found`: Product, category, or route was not found.
- `500 Internal Server Error`: An unexpected server error occurred.

## Run automated tests

```bash
npm test
```

The tests verify all required routes, errors, filtering, validation, and the full create-update-delete lifecycle.
