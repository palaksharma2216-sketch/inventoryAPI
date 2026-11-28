# Product Inventory REST API

A REST API and dashboard for managing a product inventory. It is built with Node.js, Express.js and Mongoose, and it runs with MongoDB or with a local JSON file if MongoDB is not configured.

**Developed by Palak Sharma**

## Features
- Five REST endpoints: list, get one, add, update and delete products
- Validation for all required fields, non-negative quantity and price, and duplicate SKUs
- Status codes 200, 201, 400, 404 and 500
- MongoDB with Mongoose, or a JSON file fallback when `MONGODB_URI` is empty
- Dashboard with add, edit, delete, search and inventory statistics
- Postman collection with valid and invalid examples

## Technologies
Node.js, Express.js, MongoDB, Mongoose, JavaScript, HTML, CSS, Postman.

## Folder Structure