FROM php:8.3-cli-alpine

RUN apk add --no-cache \
    git \
    unzip \
    sqlite \
    sqlite-dev \
    libzip-dev \
    oniguruma-dev \
  && docker-php-ext-install \
    pdo \
    pdo_sqlite \
    mbstring \
    zip \
    bcmath \
    fileinfo \
  && rm -rf /var/cache/apk/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

COPY backend-full/composer.json backend-full/composer.lock ./
RUN composer install --no-interaction --prefer-dist --no-scripts --no-dev

COPY backend-full/ .

RUN composer dump-autoload --optimize

COPY docker/backend/entrypoint.sh /usr/local/bin/laravel-entrypoint.sh
RUN chmod +x /usr/local/bin/laravel-entrypoint.sh

EXPOSE 8000

ENTRYPOINT ["/usr/local/bin/laravel-entrypoint.sh"]
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]
