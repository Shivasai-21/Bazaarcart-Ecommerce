# BazaarCart — complete microservices learning application

BazaarCart is an Indian e-commerce application starter built to practise application engineering, DevOps and SRE workflows. It contains a React + TypeScript frontend and five backend services using Java, Node.js and Python.

> Scope and maturity: this is a runnable learning baseline, not a production-certified commerce platform. Product listing and inventory reservation are implemented. The current User Service is customer CRUD (not secure authentication); the Order Service is an initial orchestration example; payment, full order lifecycle, transactional outbox, JWT security, robust compensation, comprehensive tests and production observability still require implementation and validation. Never use the included development credentials in a real environment.


## Local secrets setup

1. Copy `.env.example` to `.env`.
2. Replace every `REPLACE_...` value with a unique randomly generated value. Use long random values; keep database and RabbitMQ passwords URL-safe (letters and numbers) for this starter's connection-string format.
3. Keep `.env` on your machine only. It is excluded by `.gitignore`; never commit it, paste its contents into chat, or include it in screenshots/logs.
4. Start the stack with `docker compose up --build`.

The repository contains placeholders only. Docker Compose requires the local environment values and will fail fast if they are missing. For shared or production environments, do not distribute `.env` files: use a managed secret store (AWS Secrets Manager or SSM Parameter Store), IAM-based access, and a controlled injection mechanism. `.env` is suitable only for local development.

## Architecture

- Frontend: React, TypeScript, Vite, React Router, Lucide React
- User Service: Java 21, Spring Boot, Spring Data JPA
- Product Service: Node.js, Express, PostgreSQL
- Inventory Service: Python, FastAPI, SQLAlchemy, PostgreSQL
- Order Service: Java 21, Spring Boot, PostgreSQL, RabbitMQ client
- Notification Service: Node.js, RabbitMQ consumer
- Data: PostgreSQL 16, five logical databases
- Messaging: RabbitMQ 3.13
- Frontend routing: Nginx reverse proxy; browser calls same-origin `/api/v1/products`

## Run with Docker Compose on RHEL / Linux

Install Docker Engine and the Compose plugin first. From the repository root:

```bash
docker compose config
docker compose build
docker compose up -d
docker compose ps
```

Open `http://<EC2_PUBLIC_IP>:5173` after allowing inbound TCP/5173 in the EC2 security group and host firewall. For safer deployments, expose only the frontend port publicly; do not expose PostgreSQL, RabbitMQ management or internal service ports to the internet.

Verify product API through the frontend proxy:

```bash
curl -i http://localhost:5173/api/v1/products
```

Useful checks:

```bash
docker compose logs --tail=100 frontend product-service
docker compose exec frontend wget -qO- http://product-service:8082/health
docker compose exec product-service wget -qO- http://localhost:8082/health
```

## Service ports

| Component | Container port | Host mapping in this development Compose file |
|---|---:|---:|
| Frontend/Nginx | 8080 | 5173 |
| User Service | 8081 | 8081 |
| Product Service | 8082 | 8082 |
| Inventory Service | 8083 | 8083 |
| Order Service | 8084 | 8084 |
| Notification Service | 8085 | 8085 |
| PostgreSQL | 5432 | 5432 |
| RabbitMQ AMQP | 5672 | 5672 |
| RabbitMQ management | 15672 | 15672 |

The frontend container uses Docker service DNS (`product-service:8082`). Do not put an EC2 public/private IP into frontend source. In Kubernetes, configure the Nginx upstream to the Kubernetes Service DNS name, or use an Ingress/API gateway.

## Frontend functionality

- Product listing from Product Service
- Search and category filters
- Product details
- Browser-persisted cart and wishlist
- Cart quantity changes and subtotal
- Login/register, checkout, account and order-history screens as integration foundations

Cart and wishlist are local browser state in this milestone. The auth/order pages call documented endpoint contracts, but the current backend does not yet implement all those contracts. They will report API errors rather than fabricate successful operations.

## Current backend API surface

- `GET /health` on each service (where implemented)
- `GET /api/v1/products`, `GET /api/v1/products/:id` — Product Service
- `GET /api/v1/inventory/{product_id}`, `POST /api/v1/inventory/reservations` — Inventory Service
- `POST /api/v1/users`, `GET /api/v1/users/{id}` — User Service
- Order Service endpoints are an initial implementation; inspect its controller and validate request/response behavior before integrating the frontend checkout.

## Database initialization

`database/init/01-databases.sh` creates `users_db`, `products_db`, `inventory_db`, `orders_db`, and `notifications_db`, with separate local development roles. PostgreSQL init scripts run only when the data volume is first initialized. If you change the init script after the volume already exists, the changes will not be applied automatically. For a disposable learning environment only, reset with:

```bash
docker compose down -v
```

Warning: `down -v` deletes the local PostgreSQL data volume.

## Frontend build and typecheck

```bash
cd frontend
npm install
npm run typecheck
npm run build
```

## Before calling this production-ready

1. Implement password hashing, JWT validation, authorization and refresh-token strategy.
2. Implement order persistence, server-side price/stock validation, idempotency and order status transitions.
3. Add transactional outbox, RabbitMQ publisher confirms, durable queues, retry/backoff and dead-letter queues.
4. Add inventory reservation expiry/release and Saga compensation.
5. Add Flyway/Alembic migrations instead of runtime schema creation.
6. Add unit, integration, contract, end-to-end and load tests.
7. Add Prometheus metrics, structured logs, distributed tracing, dashboards, alerts, SLOs and runbooks.
8. Move secrets to AWS Secrets Manager / External Secrets; use TLS, least-privilege IAM and network policies.
9. Pin image digests, scan dependencies/images, generate SBOMs and sign images.
10. Validate backup/restore, disaster recovery, capacity and security posture.
