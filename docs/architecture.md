# System Architecture

## 1. High-Level Overview

KUniqueClothes follows a decoupled client-server architecture packaged for single-command deployment with Docker Compose and Nginx:

```text
┌─────────────────────┐        HTTP :3000        ┌──────────────────────────────┐
│   User / Admin      │ ───────────────────────► │  Nginx (frontend container)  │
│   Web Browser       │                          │  - Serves /usr/share/nginx/  │
└─────────────────────┘                          │    html (React SPA build)    │
                                                 │  - Proxies /api/ ──► :8080   │
                                                 └──────────────┬───────────────┘
                                                                │
                                                                ▼
┌───────────────────────────────────────────────────────────────────────────────┐
│                    Spring Boot 3.5 REST API (backend:8080)                    │
│  SecurityConfig (OAuth2 JWT + RateLimiterFilter)                              │
│  Controllers ──► Services ──► Repositories (JPA) ──► MySQL 8.4 (:3306)        │
│                     │                                                         │
│                     ├──► Redis 7 (:6379) : Product/Catalog cache & JWT block  │
│                     ├──► VNPay Sandbox   : Payment URL & HMAC-SHA512 IPN      │
│                     ├──► Cloudinary      : Signed image upload & deletion     │
│                     └──► Spring Mail     : Order confirmation emails          │
└───────────────────────────────────────────────────────────────────────────────┘
```

## 2. Backend Layers (`backend/src/main/java/com/projectshopbando/shopbandoapi/`)

- **Controllers (`controllers/`):** Expose REST endpoints under `/api` (configured via `spring.mvc.servlet.path: /api`) and standardize payloads with `ResponseObject<T>`.
- **Security (`config/SecurityConfig.java`, `CustomJwtDecoder.java`, `RateLimiterFilter.java`):**
  - Stateless session management using Spring Security OAuth2 Resource Server (`JWT`).
  - Method-level authorization (`@PreAuthorize`, `@PostAuthorize`) across `ADMIN`, `STAFF`, and `CUSTOMER` roles.
  - Logout invalidates tokens via a **Redis** blacklist so revoked tokens cannot be reused before expiry.
- **Services (`services/`):** Encapsulate transactional boundaries (`@Transactional`), stock validation, order lifecycle (`OnlineOrder` / `OfflineOrder`), VNPay IPN handling, and async/mail notifications.
- **Data Access (`repositories/`, `entities/`, `mappers/`):** Spring Data JPA entities mapped to DTOs via **MapStruct** (`1.6.1`) to avoid exposing persistence models directly.

## 3. Frontend Structure (`frontend/src/`)

- **Routing (`App.js`):** Public storefront routes (`/`, `/products`, `/products/:id`, `/checkout`, `/payment-return`, `/orders`, `/order-tracking/:orderid`) and admin/staff dashboard routes (`/admin`, `/admin/:tab`, `/admin/:tab/:id`).
- **State Management:**
  - `AuthContext` (`components/frontStore/AuthContext.js`) + `useTokenTimer` (`hooks/useTokenTimer.js`) manage JWT sessions and refresh flow.
  - **Redux Toolkit** (`stores.ts`, `hooks.ts`, `slice.js`) manages shopping cart state.
- **API Integration (`api/`):** Modular Axios clients reading `process.env.REACT_APP_API_BASE_URL` (defaulting to `/api` in Docker Nginx builds and `http://localhost:8080/api` for local dev).
