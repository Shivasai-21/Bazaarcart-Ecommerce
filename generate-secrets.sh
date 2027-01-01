
#!/bin/bash

set -euo pipefail
umask 077

ENV_FILE=".env"

# Check whether .env already exists
if [ -e "$ENV_FILE" ]; then
    echo "$ENV_FILE already exists. Refusing to overwrite."
    exit 1
fi

# Verify OpenSSL is installed
if ! command -v openssl >/dev/null 2>&1; then
    echo "Error: OpenSSL is not installed."
    exit 1
fi

echo "Generating $ENV_FILE with random secrets..."

# Create the file securely
{
    echo "POSTGRES_PASSWORD=$(openssl rand -hex 32)"
    echo "BAZAAR_USER_PASSWORD=$(openssl rand -hex 32)"
    echo "PRODUCT_DB_PASSWORD=$(openssl rand -hex 32)"
    echo "INVENTORY_DB_PASSWORD=$(openssl rand -hex 32)"
    echo "ORDER_DB_PASSWORD=$(openssl rand -hex 32)"
    echo "NOTIFICATION_DB_PASSWORD=$(openssl rand -hex 32)"
    echo "RABBITMQ_PASSWORD=$(openssl rand -hex 32)"
    echo "JWT_SECRET=$(openssl rand -hex 32)"
} > "$ENV_FILE"

chmod 600 "$ENV_FILE"

echo "$ENV_FILE generated successfully."
echo "Permissions set to owner read/write only."