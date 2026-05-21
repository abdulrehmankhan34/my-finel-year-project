# Docker Setup — Stellar Loyalty Spark

Is project ko Docker se chalao taake **Node, PHP, Composer** ki versions sab ke system par same rahein. Dependencies container ke andar install hoti hain.

## Requirements

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows / Mac / Linux)

## Quick start (development)

Project folder mein terminal kholo:

```bash
docker compose up --build
```

| Service   | URL                      |
|-----------|--------------------------|
| Frontend  | http://localhost:8080    |
| Backend   | http://localhost:8000    |
| Health    | http://localhost:8000/up |

Pehli dafa build 2–5 minute le sakti hai (npm + composer install).

Rukne ke liye: `Ctrl+C`, phir optional `docker compose down`.

## Production build (optional)

Static frontend + backend:

```bash
docker compose -f docker-compose.prod.yml up --build
```

Frontend: http://localhost:8080 (nginx)

## Kisi ko project dena

1. Poora folder share karo (**`node_modules`** aur **`backend-full/vendor`** exclude kar sakte ho — Docker khud install karega).
2. Unhein sirf **Docker Desktop** chahiye.
3. Woh `docker compose up --build` chalayein.

## Common issues

**Port already in use**  
`8080` ya `8000` kisi aur app use kar rahi ho to `docker-compose.yml` mein ports badlo, maslan `"3000:8080"`.

**Windows: slow file sync**  
Agar dev server bahut slow ho to sirf production compose try karo:  
`docker compose -f docker-compose.prod.yml up --build`

**API errors in browser**  
Frontend browser se `http://localhost:8000/api/v1` call karta hai. Backend container `8000` par hona chahiye.

**Demo login**  
`alex@example.com` / `password123` (seeded on first `docker compose up`).

## Clean reset

```bash
docker compose down -v
docker compose up --build
```

`-v` volumes (node_modules cache, DB) delete karta hai.
