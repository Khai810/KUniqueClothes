# KUniqueClothes — Full-Stack Fashion E-Commerce Platform

A full-stack fashion e-commerce web application featuring a customer storefront, an admin management dashboard, role-based OAuth2/JWT authentication, Redis caching, concurrent inventory locking, VNPay online payment integration, Cloudinary media management, and automated email confirmations.

---

## Key Features

### Customer Storefront (`frontend/`)
- **Product Discovery:** Landing showcase, category filtering, keyword/price search, and detailed product pages with size availability.
- **Shopping Cart & Checkout:** Cart state management with Redux Toolkit, online checkout via **VNPay**, and COD/offline order support.
- **Order Tracking & Profile:** Customer registration/login, order history lookup, order status tracking, and account profile updates.
- **Automated Notifications:** Order confirmation emails sent automatically via **Spring Mail** upon successful order creation/payment.

### Admin & Staff Portal (`frontend/` + `backend/`)
- **Catalog & Inventory Management:** Create, update, enable/disable products and categories; manage per-size stock quantities (`ProductSize`).
- **Media Management:** Direct signed image upload and deletion powered by **Cloudinary**.
- **Order & Staff Management:** Process customer orders, update order statuses, manage staff accounts, and view revenue/order analytics charts (**Chart.js**).

### Backend Engineering Highlights (`backend/`)
- **Concurrent Inventory Protection:** Enforces **Pessimistic Write Locking** (`LockModeType.PESSIMISTIC_WRITE` with a `5000ms` query lock timeout in `ProductSizeRepository`) to prevent overselling during simultaneous checkouts.
- **Stateless Auth & Token Revocation:** **Spring Security OAuth2 Resource Server (JWT)** with role-based access control (`ADMIN`, `STAFF`, `CUSTOMER`), token refresh, and **Redis** token blacklisting on logout.
- **Payment Integrity:** **VNPay** payment URL generation and **HMAC-SHA512** IPN callback verification (`VNPayIpnHandler`) with automatic order cancellation on failed payment.
- **Caching:** **Redis** caching layer (`@EnableCaching` / `RedisConfig`) to speed up frequent catalog reads.

---

## System Architecture

```text
Browser (http://localhost:3000)
   │
   ▼
Nginx Load Balancer & React SPA (frontend container :80 -> host :3000)
   ├── /      ──► React 18 + Redux Toolkit + Bootstrap 5 static bundle
   └── /api/  ──► least_conn Load Balancer across 2 Spring Boot instances
                      ├──► backend-1:8080 ┐
                      └──► backend-2:8080 ┴──► MySQL 8.4 (row locks)
                                          ├──► Redis 7   (cache, JWT blacklist, rate limit)
                                          ├──► Cloudinary, VNPay Sandbox, SMTP
```

For detailed diagrams and design decisions, see [docs/architecture.md](docs/architecture.md) and [docs/benchmarks.md](docs/benchmarks.md).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 17, Spring Boot 3.5.3, Spring Security (OAuth2 Resource Server / JWT), Spring Data JPA, Spring Mail, MapStruct, Lombok |
| **Frontend** | React 18, TypeScript 4.9, Redux Toolkit, React Router v5, Bootstrap 5, Axios, Chart.js |
| **Database & Cache** | MySQL 8.4, Redis 7 |
| **External Services** | VNPay Payment Gateway (HMAC-SHA512 IPN), Cloudinary API, Gmail SMTP |
| **Testing** | JUnit 5, Spring Boot Test (`OrderConcurrencyTest`, `VNPayIpnHandlerTest`, `CreateOrderTest`, `UploadFileServiceTest`) |
| **Deployment** | Docker, Docker Compose, Nginx |

---

## Project Structure

```text
KUniqueClothes/
├── backend/                     # Spring Boot REST API (Java 17, Maven)
│   ├── Dockerfile               # Multi-stage Maven build -> Eclipse Temurin 17 JRE
│   ├── pom.xml
│   └── src/
│       ├── main/java/.../
│       │   ├── config/          # SecurityConfig, RedisConfig, CorsConfig, VnPayConfig, CloudinaryConfig
│       │   ├── controllers/     # REST endpoints (/api/*)
│       │   ├── entities/        # JPA entities (Product, ProductSize, Order, Customer, Staff, Account...)
│       │   ├── repositories/    # Spring Data JPA repositories (incl. PESSIMISTIC_WRITE lock query)
│       │   ├── services/        # Business logic (OrderService, PaymentService, VNPayIpnHandler...)
│       │   └── exception/       # GlobalExceptionHandler & custom exceptions
│       ├── main/resources/
│       │   └── application.yaml # Environment-driven configuration
│       └── test/                # JUnit 5 unit & concurrency integration tests
├── frontend/                    # React 18 + Redux Toolkit + Bootstrap 5 UI
│   ├── Dockerfile               # Multi-stage Node 18 build -> Nginx Alpine
│   ├── nginx.conf
│   ├── package.json
│   └── src/
│       ├── api/                 # Axios API clients (AuthApi, ProductApi, OrderApi, PaymentApi...)
│       ├── components/          # Storefront & Admin dashboard components
│       ├── pages/               # Route pages (Landing, ProductList, CheckOut, Dashboard...)
│       └── stores.ts / slice.js # Redux store & cart state
├── nginx/
│   └── nginx.conf               # Reverse proxy (/ -> React SPA, /api/ -> Spring Boot)
├── docs/                        # Technical documentation
│   ├── architecture.md
│   ├── api-reference.md
│   ├── concurrency-and-payment.md
│   └── deployment.md
├── docker-compose.yml           # Full-stack orchestration (MySQL, Redis, Backend, Frontend)
└── .env.example                 # Template environment variables
```

---

## Quick Start (Docker Compose)

Run the entire stack (**MySQL + Redis + Spring Boot Backend + React/Nginx Frontend**) with one command:

```bash
# 1. Clone repository
git clone https://github.com/Khai810/KUniqueClothes.git
cd KUniqueClothes

# 2. Configure environment variables
cp .env.example .env
# Edit .env with strong passwords, a 64-byte base64 JWT_SIGNER_KEY, Cloudinary, and SMTP credentials
# Tip to generate JWT_SIGNER_KEY: openssl rand -base64 64

# 3. Build and start all containers
docker compose up -d --build

# 4. Verify running services
docker compose ps
```

Once started:
- **Storefront & Admin UI:** `http://localhost:3000`
- **Backend API Base URL:** `http://localhost:8080/api`
- **Default Seeded Admin Account** (created on startup by `ApplicationInitConfig` if not present):
  - Email: `admin@gmail.com`
  - Password: `admin` *(change immediately in non-local environments)*

---

## Local Development (Without Full Docker Stack)

### 1. Start MySQL & Redis (or use Docker only for DB/Cache)
```bash
docker compose up -d mysql redis
```

### 2. Run Backend
```bash
cd backend
./mvnw spring-boot:run
```
Backend runs at `http://localhost:8080/api`. Ensure environment variables from `.env` are exported in your shell or IDE run configuration.

### 3. Run Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm start
```
Frontend dev server runs at `http://localhost:3000`.

---

## Testing

The backend includes unit and integration tests under `backend/src/test/java/com/projectshopbando/shopbandoapi/`:

| Test Class | Coverage |
| :--- | :--- |
| `OrderConcurrencyTest` | Verifies pessimistic locking prevents overselling when multiple threads place concurrent orders for the same product size. |
| `VNPayIpnHandlerTest` | Verifies VNPay HMAC-SHA512 IPN signature validation, order confirmation, and order cancellation on failed payments. |
| `CreateOrderTest` | Tests order creation business rules, stock deduction, and response mapping. |
| `UploadFileServiceTest` | Tests Cloudinary signature/upload handling. |
| `ShopBanDoApiApplicationTests` | Verifies Spring application context initialization. |

Run tests (requires a local MySQL and Redis instance matching `backend/src/test/resources/application-test.yaml`):

```bash
cd backend
TEST_DB_PASSWORD=change_me ./mvnw test
```

---

## Load Balancing & Benchmark Highlights

Tested against the 5-container Docker Compose stack (`nginx` + `backend-1` + `backend-2` + `mysql:8.4` + `redis:7`, reproducible via [scripts/benchmark.py](scripts/benchmark.py)):

- **Nginx `least_conn` Load Balancing:** Verified 50/50 request distribution across `backend-1` and `backend-2` during 100 concurrent checkout requests (`server.forward-headers-strategy: native` preserves client IP for Redis rate limiting).
- **Read Throughput (Cached):** `GET /api/products/landing` achieved **2,807.61 req/s** at 100 concurrency (**31 ms P50 / 64 ms P95**, 0 failed requests out of 1,500).
- **Concurrent Checkout Stress Test:** Under **100 concurrent checkout requests** competing for **10 units** of stock, **10 orders succeeded (`HTTP 201`)**, **90 rejected cleanly (`HTTP 400`)**, final stock = **`0`** (**0 overselling**, completed in `0.77s`).

See [docs/benchmarks.md](docs/benchmarks.md) for full tables and commands.

---

## Documentation

- [System Architecture](docs/architecture.md)
- [REST API Reference](docs/api-reference.md)
- [Concurrency Control & VNPay Payment Flow](docs/concurrency-and-payment.md)
- [Load Balancing & Benchmarks](docs/benchmarks.md)
- [Deployment & Environment Guide](docs/deployment.md)
