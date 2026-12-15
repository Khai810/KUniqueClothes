# REST API Reference

Base URL: `/api` (for example, `http://localhost:8080/api` or `http://localhost:3000/api` via Nginx proxy).  
Protected endpoints require `Authorization: Bearer <access_token>`.

---

## Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Public | Authenticate user and return access/refresh JWT tokens |
| `POST` | `/auth/refresh-token` | Public | Issue a new access token using a valid refresh token |
| `POST` | `/auth/logout` | Authenticated | Blacklist current token in Redis |

## Products (`/api/products`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products/landing` | Public | Fetch featured/landing products |
| `GET` | `/products/search` | Public | Search and filter products with pagination |
| `GET` | `/products/{id}` | Public | Get product detail and available sizes |
| `GET` | `/products/admin` | Admin / Staff | List all products (including disabled) with filters |
| `GET` | `/products/admin/{id}` | Admin / Staff | Get admin product detail |
| `POST` | `/products/admin` | Admin / Staff | Create a new product and size inventory |
| `PUT` | `/products/admin/{id}` | Admin / Staff | Update product details, images, and stock |
| `POST` | `/products/admin/{id}/disable` | Admin / Staff | Disable/hide a product |
| `GET` | `/products/admin/stats` | Admin / Staff | Product sales statistics |

## Categories (`/api/categories`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Public | List active categories |
| `GET` | `/categories/{id}` | Public | Get category details |
| `GET` | `/categories/admin` | Admin / Staff | List all categories for management |
| `GET` | `/categories/admin/{id}` | Admin / Staff | Get category detail for editing |
| `POST` | `/categories/admin` | Admin / Staff | Create a new category |
| `PUT` | `/categories/admin/{id}` | Admin / Staff | Update an existing category |

## Orders (`/api/orders`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders` | Public | Create online or offline order (applies pessimistic stock locking) |
| `GET` | `/orders/{id}/status` | Public | Check order status |
| `GET` | `/orders/{id}` | Authenticated | Get full order details |
| `GET` | `/orders/customers` | Customer / Staff / Admin | List orders for a `customerId` |
| `GET` | `/orders/admin` | Admin / Staff | List and filter all orders |
| `PUT` | `/orders/admin/{id}` | Admin / Staff | Update order status |
| `DELETE` | `/orders/{id}` | Admin / Staff | Delete order by ID |
| `GET` | `/orders/admin/stats` | Admin / Staff | Revenue/order statistics |
| `GET` | `/orders/admin/status-stats` | Admin / Staff | Order count breakdown by status |

## Customers, Accounts & Staff (`/api/customers`, `/api/accounts`, `/api/staffs`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/customers` | Public | Register a customer account |
| `GET` | `/customers` | Admin / Staff | Search customers by phone |
| `GET` | `/customers/admin/with-account` | Admin / Staff | List registered customers with accounts |
| `GET` | `/customers/{id}` | Self / Admin / Staff | Get customer profile |
| `PUT` | `/customers/{id}` | Self / Admin / Staff | Update customer profile |
| `PUT` | `/accounts/{customerId}` | Authenticated | Update account credentials/details |
| `GET` | `/staffs` | Admin / Staff | List staff members |
| `GET` | `/staffs/{id}` | Authenticated | Get staff detail |
| `POST` | `/staffs` | Admin | Create staff account |
| `PUT` | `/staffs/{id}` | Admin / Staff | Update staff info |

## Payment & Media Upload (`/api/payment`, `/api/upload`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/payment/vnpay-ipn` | Public (VNPay callback) | Verify VNPay HMAC-SHA512 signature and finalize/cancel order |
| `GET` | `/upload/sign` | Admin / Staff | Generate signed Cloudinary upload parameters |
| `DELETE` | `/upload/{publicId}` | Admin / Staff | Delete image asset from Cloudinary |
