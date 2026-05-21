#!/bin/sh
set -e

cd /var/www/html

if [ ! -f .env ]; then
  cp .env.example .env
fi

composer install --no-interaction --prefer-dist

if ! grep -q '^APP_KEY=base64:' .env 2>/dev/null; then
  php artisan key:generate --force --no-interaction
fi

mkdir -p database
touch database/database.sqlite
chmod -R 775 storage bootstrap/cache 2>/dev/null || true

php artisan migrate --force --no-interaction
php artisan db:seed --force --no-interaction

exec "$@"
