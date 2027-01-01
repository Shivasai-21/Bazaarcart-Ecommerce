# BazaarCart Frontend

React + TypeScript + Vite storefront.

## Included
- Responsive storefront and product catalogue
- Product search, category filtering and product details
- Persistent browser cart and wishlist
- Cart quantity controls and totals
- Login/register, checkout, account and order-history UI
- Typed API client and same-origin Nginx reverse proxy

## Run locally
```bash
npm install
cp .env.example .env
npm run dev
npm run typecheck
npm run build
```

## Docker
```bash
docker build -t bazaarcart-frontend:1.0.0 .
docker run --rm -p 5173:8080 bazaarcart-frontend:1.0.0
```
The included Nginx config assumes `product-service` is resolvable on the same Docker network and listens on port 8082. The frontend browser calls `/api/v1/products`; it does not know an EC2 IP.

## Backend contracts still required
The existing Product Service integration expects `GET /api/v1/products` -> `{ "items": Product[], "count": number }`.
Authentication UI expects `POST /api/v1/auth/login` and `/api/v1/auth/register`, returning `{accessToken,user:{id,name,email}}`.
Checkout expects `POST /api/v1/orders`; order history expects `GET /api/v1/orders`.
Those authentication/order endpoints must be implemented and tested in their backend services. Payment is not integrated; do not enter real payment details. Cart and wishlist currently persist in browser localStorage and are not a cross-device authenticated cart.
