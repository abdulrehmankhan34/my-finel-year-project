# Stellar Loyalty Spark

Loyalty program UI (React + Vite + shadcn) with Laravel backend skeleton in `backend-full/`.

## Run with Docker (recommended)

No local Node/PHP install needed. See **[DOCKER.md](./DOCKER.md)**.

```bash
docker compose up --build
```

- App: http://localhost:8080
- API base (browser): http://localhost:8000/api/v1
- Demo **admin**: `alex@example.com` / `password123` (Manage panel access)
- Demo **customer**: `customer@example.com` / `password123` (no Manage)
- **Forgot password:** Login → Forgot password? → dev mode shows reset link on screen

## Run without Docker

**Frontend**

```bash
npm ci
npm run dev
```

**Backend** (`backend-full/`)

```bash
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate
php artisan serve
```

Set `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1` in a root `.env` file if needed.
