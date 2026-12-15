# Deployment & Environment Guide

## 1. Environment Variables (`.env`)

Copy `.env.example` to `.env` in the repository root before running `docker compose`:

| Variable | Example / Default | Description |
| :--- | :--- | :--- |
| `DB_NAME` | `shopBanDo` | MySQL database name |
| `DB_USERNAME` | `root` | MySQL user |
| `DB_PASSWORD` | `change_me` | MySQL password (used by both `mysql` and `backend`) |
| `REDIS_PASSWORD` | `change_me` | Redis authentication password |
| `JWT_SIGNER_KEY` | *(64-byte base64)* | HMAC signing key for JWT tokens (`openssl rand -base64 64`) |
| `JWT_VALID_DURATION` | `15` | Access token lifetime (minutes) |
| `JWT_REFRESH_DURATION` | `30` | Refresh token lifetime (days/minutes per `AuthenticationService`) |
| `MAIL_HOST` | `smtp.gmail.com` | SMTP server host |
| `MAIL_PORT` | `587` | SMTP STARTTLS port |
| `MAIL_USERNAME` | `your_email@gmail.com` | Sender email address |
| `MAIL_PASSWORD` | `your_app_password` | SMTP app password |
| `CLOUDINARY_CLOUD_NAME` | `your_cloud_name` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | `your_api_key` | Cloudinary API key |
| `CLOUDINARY_SECRET_KEY` | `your_secret_key` | Cloudinary secret key |
| `FRONTEND_PORT` | `3000` | Host port mapped to Nginx frontend (`:80`) |
| `BACKEND_PORT` | `8080` | Host port mapped to Spring Boot API (`:8080`) |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed CORS origin in `CorsConfig` |
| `REACT_APP_API_BASE_URL` | `/api` | Baked into React bundle at build time |

---

## 2. Docker Compose Commands

```bash
# Build and start all services (mysql, redis, backend, frontend)
docker compose up -d --build

# View container status and health checks
docker compose ps

# Follow backend logs
docker compose logs -f backend

# Stop services (preserves MySQL/Redis named volumes)
docker compose down

# Stop and remove volumes (full clean reset)
docker compose down -v
```

---

## 3. Troubleshooting

- **Frontend cannot reach Backend in Docker:** Verify `REACT_APP_API_BASE_URL=/api` was passed as a build arg when building `frontend`, and `nginx/nginx.conf` is mounted to `/etc/nginx/nginx.conf`.
- **CORS errors during local development (`npm start`):** Ensure `FRONTEND_URL` in backend environment matches `http://localhost:3000` and `frontend/.env` sets `REACT_APP_API_BASE_URL=http://localhost:8080/api`.
- **VNPay Return URL:** `VnPayConfig.vnp_ReturnUrl` defaults to `http://localhost:3000/payment-return`, which matches the default `FRONTEND_PORT=3000`.
