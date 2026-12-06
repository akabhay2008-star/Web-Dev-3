# AuraCart - Full-Stack E-Commerce Platform

AuraCart is a full-stack e-commerce web application built with **MongoDB + Mongoose**, **Express.js** REST APIs with **JWT + bcrypt** authentication and role-based access (`customer` and `admin`), and a **React (Vite) + Tailwind CSS** frontend.

**Live Deployment:** [https://auracart-capstone.vercel.app](https://auracart-capstone.vercel.app)

---

## Features

### Storefront & Customer Flow
- **Authentication & Profile**: Register, login, logout, protected routes, bcrypt password hashing, and password updates (`PUT /api/auth/change-password`).
- **Product Catalogue**: Debounced search, category pages, price range filtering, in-stock toggle, sorting, pagination, and stock badges (`In Stock`, `Only X left`, `Out of Stock`).
- **Product Details**: Image gallery, size/color variants, quantity limits based on current stock, wishlist toggle, and customer reviews.
- **Cart & Wishlist**: Shopping cart and wishlist persisted in MongoDB per user.
- **Checkout & Addresses**: Manage saved delivery addresses, add new addresses inline, review tax (10%) and shipping (`Free` above ₹1,500, otherwise ₹99), and validate stock before creating an order.
- **Test Payment Flow**: Simulated payment screen supporting both success (with stock deduction) and failure (with retry), without collecting real card details.
- **Order Tracking & Cancellations**: Order history, itemized order snapshots, 4-stage status timeline (`Placed -> Confirmed -> Shipped -> Delivered`), and cancellation for `Placed` or `Confirmed` orders with stock restoration.

### Admin Dashboard
- **Overview & Alerts**: Paid revenue, order counts, status breakdown, customer counts, and low-stock alerts (`stock <= 5`).
- **Product & Stock Management**: Add, edit, and delete products (with confirmation modal), manage size/color variants, upload images via `multer` or add image URLs, and toggle `active`/`inactive` status.
- **Category Management**: Create, edit, and delete categories (deletion is blocked if products are still linked to the category).
- **Order Management**: Filter all orders by status and update fulfillment progress (`Placed`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`).

---

## Tech Stack

- **Frontend**: React 18 (Vite), Tailwind CSS, React Router v6, Axios, Context API, `react-hot-toast`, `lucide-react`
- **Backend**: Node.js, Express.js, `express-validator`, `multer`, `cors`, `dotenv`
- **Database**: MongoDB with Mongoose (local MongoDB or MongoDB Atlas)
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`

---

## Folder Structure

```text
Capstone/
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── assets/
│       ├── components/         # common, product, and admin UI components
│       ├── context/            # AuthContext, CartContext, WishlistContext
│       ├── hooks/              # useDebounce, useWishlist
│       ├── pages/              # Storefront, Orders, Profile, Admin, 404
│       ├── services/           # Axios instance and API helpers
│       └── utils/              # Formatters and image URL helpers
└── server/
    ├── .env.example
    ├── package.json
    ├── app.js                  # Express app and middleware setup
    ├── server.js               # DB connection and HTTP server entry
    ├── config/db.js
    ├── controllers/            # Request handlers per resource
    ├── middleware/             # Auth, role checks, validation, uploads, errors
    ├── models/                 # Mongoose schemas
    ├── routes/                 # REST route definitions
    ├── tests/api.test.js       # Integration tests
    ├── uploads/                # Seeded product images and Multer uploads
    └── utils/                  # AppError, generateToken, seed.js
```

---

## Setup & Local Run Guide

### Prerequisites
- Node.js v18+
- MongoDB running locally on `127.0.0.1:27017` or a MongoDB Atlas URI

### 1. Environment Variables

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/auracart_capstone
JWT_SECRET=your_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Optional: create `client/.env` from `client/.env.example` if deploying frontend and backend on separate origins. In local development, Vite proxies `/api` and `/uploads` to `http://localhost:5000`.

### 2. Install Dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 3. Seed Sample Data (6 Categories & 24 Products)

```bash
cd server
npm run seed
```

### 4. Start Backend and Frontend

Run in two terminals:

```bash
# Terminal 1: Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2: Frontend (http://localhost:5173)
cd client
npm run dev
```

### 5. Run API Tests

```bash
cd server
npm test
```

Tests run against an isolated `auracart_capstone_test` database and clean up afterward so development data stays untouched.

---

## Environment Variables Reference

| File | Variable | Purpose |
| --- | --- | --- |
| `server/.env` | `PORT` | Express port (default `5000`) |
| `server/.env` | `NODE_ENV` | `development`, `production`, or `test` |
| `server/.env` | `MONGO_URI` | MongoDB local or Atlas connection string |
| `server/.env` | `JWT_SECRET` | Secret used to sign and verify JWTs |
| `server/.env` | `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `server/.env` | `CLIENT_URL` | Allowed CORS frontend origin |
| `client/.env` | `VITE_API_URL` | Optional API base URL for separate hosting |
| `client/.env` | `VITE_MEDIA_URL` | Optional backend origin for uploaded media |

---

## Demo Accounts

Seeded via `npm run seed`:

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@auracart.com` | `Admin@123` |
| **Customer** | `customer@auracart.com` | `Customer@123` |

---

## Database Models

1. **User**: `name`, `email` (unique), `passwordHash` (`select: false`), `role` (`customer` | `admin`), `createdAt`
2. **Address**: `userId`, `fullName`, `phone`, `line1`, `line2`, `city`, `state`, `pincode`, `isDefault`
3. **Category**: `name`, `slug` (unique), `description`
4. **Product**: `name`, `description`, `price`, `images[]`, `categoryId`, `stock`, `variants[{ size, color }]`, `status`, `averageRating`, `numReviews`
5. **Cart**: `userId` (unique), `items[{ productId, quantity, variant }]`
6. **Wishlist**: `userId` (unique), `productIds[]`
7. **Order**: `userId`, `addressSnapshot`, `itemsSnapshot[]`, `totals{ subtotal, shipping, tax, total }`, `paymentStatus`, `paymentDetails`, `orderStatus`, `statusHistory[]`, `createdAt`
8. **Review**: `userId`, `productId`, `rating`, `comment` (unique per user + product)

---

## REST API Endpoints

### Auth
- `POST /api/auth/register`: Register customer account
- `POST /api/auth/login`: Login and receive JWT token
- `GET /api/auth/me`: Get current user (`Protected`)
- `PUT /api/auth/profile`: Update display name (`Protected`)
- `PUT /api/auth/change-password`: Verify current password and save new password (`Protected`)

### Products, Categories & Reviews
- `GET /api/products`: Search, filter, sort, and paginate products
- `GET /api/products/:id`: Get product details
- `POST /api/products`: Create product (`Admin`)
- `PUT /api/products/:id`: Update product (`Admin`)
- `DELETE /api/products/:id`: Delete product (`Admin`)
- `POST /api/products/upload`: Upload product images via Multer (`Admin`)
- `GET /api/products/:id/reviews`: List product reviews
- `POST /api/products/:id/reviews`: Create/update review (`Protected`)
- `DELETE /api/reviews/:reviewId`: Delete review (`Owner` or `Admin`)
- `GET /api/categories`: List all categories with active product counts
- `GET /api/categories/:slug`: Get category by slug
- `POST /api/categories`: Create category (`Admin`)
- `PUT /api/categories/:id`: Update category (`Admin`)
- `DELETE /api/categories/:id`: Delete empty category (`Admin`)

### Cart, Wishlist & Addresses
- `GET /api/cart`: Get persistent cart and server-calculated totals (`Protected`)
- `POST /api/cart`: Add item to cart with stock check (`Protected`)
- `PUT /api/cart/:itemId`: Update item quantity (`Protected`)
- `DELETE /api/cart/:itemId`: Remove line item (`Protected`)
- `DELETE /api/cart`: Clear cart (`Protected`)
- `GET /api/wishlist`: Get wishlist products (`Protected`)
- `POST /api/wishlist`: Add product to wishlist (`Protected`)
- `DELETE /api/wishlist/:productId`: Remove product from wishlist (`Protected`)
- `GET /api/addresses`: List saved addresses (`Protected`)
- `POST /api/addresses`: Add address (`Protected`)
- `PUT /api/addresses/:id`: Update address (`Protected`)
- `DELETE /api/addresses/:id`: Delete address (`Protected`)
- `PATCH /api/addresses/:id/default`: Set default address (`Protected`)

### Orders, Test Payment & Admin
- `POST /api/orders`: Validate stock and address, then create order (`Protected`)
- `POST /api/orders/:id/pay`: Simulate test payment (`success` or `failure`) (`Protected`)
- `GET /api/orders/my`: List logged-in customer's orders (`Protected`)
- `GET /api/orders/:id`: Get order details (`Owner` or `Admin`)
- `PUT /api/orders/:id/cancel`: Cancel `Placed`/`Confirmed` order and restore stock (`Owner`)
- `GET /api/orders`: List all orders (`Admin`)
- `PUT /api/orders/:id/status`: Update fulfillment status (`Admin`)
- `GET /api/admin/stats`: Dashboard metrics, low-stock items, and recent orders (`Admin`)
