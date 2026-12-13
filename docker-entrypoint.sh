#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"

# Bind Apache to Render's dynamic PORT
sed -i "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/g" /etc/apache2/sites-available/000-default.conf

# Ensure writable Laravel runtime directories
mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

# Ensure public storage symlink exists (used as local fallback)
php artisan storage:link --force >/dev/null 2>&1 || true

# Cache Laravel config, routes, and views using runtime environment variables
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run database migrations against TiDB
php artisan migrate --force

# Optionally seed initial demo data once when users table is empty
if [ "${SEED_ON_DEPLOY:-false}" = "true" ]; then
    USER_COUNT=$(php -r "require 'vendor/autoload.php'; \$app = require 'bootstrap/app.php'; \$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap(); echo App\Models\User::count();" 2>/dev/null || echo "1")
    if [ "$USER_COUNT" = "0" ]; then
        php artisan db:seed --force
    fi
fi

exec apache2-foreground
