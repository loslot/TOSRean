#!/bin/sh
set -e

echo "Listen ${PORT}" > /etc/apache2/ports.conf

# These run at start, not at build, because they need Render's environment variables.
php artisan storage:link --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force

chown -R www-data:www-data storage bootstrap/cache

exec "$@"
