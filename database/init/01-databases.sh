#!/bin/sh
set -eu
: "${POSTGRES_USER:?POSTGRES_USER is required}"
: "${BAZAAR_USER_PASSWORD:?BAZAAR_USER_PASSWORD is required}"
: "${PRODUCT_DB_PASSWORD:?PRODUCT_DB_PASSWORD is required}"
: "${INVENTORY_DB_PASSWORD:?INVENTORY_DB_PASSWORD is required}"
: "${ORDER_DB_PASSWORD:?ORDER_DB_PASSWORD is required}"
: "${NOTIFICATION_DB_PASSWORD:?NOTIFICATION_DB_PASSWORD is required}"

psql -v ON_ERROR_STOP=1 \
  -v user_password="$BAZAAR_USER_PASSWORD" \
  -v product_password="$PRODUCT_DB_PASSWORD" \
  -v inventory_password="$INVENTORY_DB_PASSWORD" \
  -v order_password="$ORDER_DB_PASSWORD" \
  -v notification_password="$NOTIFICATION_DB_PASSWORD" \
  --username "$POSTGRES_USER" --dbname postgres <<'EOSQL'
CREATE DATABASE users_db;
CREATE DATABASE products_db;
CREATE DATABASE inventory_db;
CREATE DATABASE orders_db;
CREATE DATABASE notifications_db;
CREATE USER bazaar_user WITH PASSWORD :'user_password';
CREATE USER bazaar_product WITH PASSWORD :'product_password';
CREATE USER bazaar_inventory WITH PASSWORD :'inventory_password';
CREATE USER bazaar_order WITH PASSWORD :'order_password';
CREATE USER bazaar_notification WITH PASSWORD :'notification_password';
GRANT ALL PRIVILEGES ON DATABASE users_db TO bazaar_user;
GRANT ALL PRIVILEGES ON DATABASE products_db TO bazaar_product;
GRANT ALL PRIVILEGES ON DATABASE inventory_db TO bazaar_inventory;
GRANT ALL PRIVILEGES ON DATABASE orders_db TO bazaar_order;
GRANT ALL PRIVILEGES ON DATABASE notifications_db TO bazaar_notification;
EOSQL

for entry in "users_db bazaar_user" "products_db bazaar_product" "inventory_db bazaar_inventory" "orders_db bazaar_order" "notifications_db bazaar_notification"; do
  set -- $entry
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$1" -c "GRANT ALL ON SCHEMA public TO $2;"
done
