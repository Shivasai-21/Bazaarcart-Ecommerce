# generate secrets.sh for bazaarcart-source environment variables
# This script generates a .env file with random secrets for the bazaarcart-source project.
#!/bin/bash
set -e pipefail
umask 077

ENV_FILE=".env"

# Check if .env file already exists
if [ -e "$ENV_FILE" ]; then
    echo "$ENV_FILE already exists. Please remove it before running this script."
    exit 1
fi

echo "Generating $ENV_FILE with random secrets..."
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

echo "$ENV_FILE generated successfully."

