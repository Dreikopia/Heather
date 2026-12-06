# --------------------------------------------------
# Stage 1: PHP application
# --------------------------------------------------
FROM php:8.5-apache AS app

WORKDIR /var/www/html

# Install system dependencies and PHP extensions.
# OPcache is built into PHP 8.5 and cannot be installed with docker-php-ext-install.
RUN apt-get update && apt-get install -y \
    libicu-dev \
    libpq-dev \
    libzip-dev \
    libonig-dev \
    unzip \
    && docker-php-ext-install \
    pdo_pgsql \
    intl \
    zip \
    mbstring \
    bcmath \
    && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Configure Apache to serve Laravel's public directory
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public

RUN echo "ServerName localhost" >> /etc/apache2/apache2.conf

RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' \
    /etc/apache2/sites-available/*.conf \
    /etc/apache2/apache2.conf \
    /etc/apache2/conf-available/*.conf \
    && sed -ri 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf \
    && sed -i 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf \
    && sed -i 's/<VirtualHost \*:80>/<VirtualHost *:10000>/' /etc/apache2/sites-available/000-default.conf \
    && a2enmod rewrite headers

# Install PHP dependencies
COPY composer.json composer.lock ./

# GitHub dist downloads are occasionally flaky; retry a few times before failing.
RUN for attempt in 1 2 3 4 5; do \
    COMPOSER_MAX_PARALLEL_HTTP=4 composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --no-progress \
    --no-scripts \
    && break; \
    if [ "$attempt" -eq 5 ]; then exit 1; fi; \
    echo "Composer install failed (attempt $attempt); retrying..."; \
    done

# Copy Laravel application
COPY . .

# Generate optimized Composer autoload files
RUN composer dump-autoload --no-dev --optimize

# --------------------------------------------------
# Stage 2: Frontend build
# Inherits the PHP stage because the Wayfinder plugin shells out to artisan.
# --------------------------------------------------
FROM app AS assets

# Node/npm binaries from the official Node image
COPY --from=node:22-bookworm-slim /usr/local/bin /usr/local/bin
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules

# Install frontend dependencies
RUN npm ci

# Environment variables required during the Vite build
ARG VITE_API_BASE_URL=/api
ARG VITE_MAPBOX_TOKEN

ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_MAPBOX_TOKEN=${VITE_MAPBOX_TOKEN}

# Build React frontend
RUN npm run build
# --------------------------------------------------
# Stage 3: Production image
# --------------------------------------------------
FROM app AS production

# Copy compiled frontend assets
COPY --from=assets /var/www/html/public/build ./public/build

# Set Laravel directory permissions
RUN chown -R www-data:www-data storage bootstrap/cache

# Render uses port 10000 by default
EXPOSE 10000

CMD ["apache2-foreground"]