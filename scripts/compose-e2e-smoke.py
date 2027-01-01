#!/usr/bin/env python3
"""Black-box smoke test for the Compose application through the Nginx frontend."""
import json
import os
import time
import urllib.error
import urllib.request
import uuid

BASE = os.environ.get("BAZAARCART_BASE_URL", "http://127.0.0.1").rstrip("/")


def request(path, method="GET", body=None, token=None, retry_seconds=0):
    data = None if body is None else json.dumps(body).encode()
    headers = {"Accept": "application/json"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = f"Bearer {token}"
    deadline = time.monotonic() + retry_seconds
    while True:
        try:
            req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
            with urllib.request.urlopen(req, timeout=5) as response:
                raw = response.read()
                return response.status, json.loads(raw) if raw else None
        except (urllib.error.URLError, TimeoutError) as exc:
            if time.monotonic() >= deadline:
                raise RuntimeError(f"{method} {path} failed: {exc}") from exc
            time.sleep(2)
        except urllib.error.HTTPError as exc:
            detail = exc.read().decode(errors="replace")
            raise RuntimeError(f"{method} {path} returned HTTP {exc.code}: {detail}") from exc


def main():
    _, products = request("/api/v1/products", retry_seconds=120)
    assert products and products.get("items"), "Product catalogue is empty"
    product = next((p for p in products["items"] if p.get("id") == "P101"), products["items"][0])
    assert product.get("id") and product.get("price") is not None, "Product response is missing id or price"

    email = f"compose-smoke-{uuid.uuid4().hex[:12]}@example.test"
    password = "BazaarCart-Smoke-2027!"
    status, registered = request("/api/v1/auth/register", "POST", {
        "name": "Compose Smoke Test", "email": email, "password": password
    }, retry_seconds=30)
    assert status == 201, f"Registration returned {status}"
    token = registered.get("accessToken")
    assert token, "Registration response did not contain an access token"

    _, current_user = request("/api/v1/auth/me", token=token)
    assert current_user.get("email") == email, "Authenticated user does not match registered account"

    _, logged_in = request("/api/v1/auth/login", "POST", {"email": email, "password": password})
    assert logged_in.get("accessToken"), "Login did not return an access token"

    status, order = request("/api/v1/orders", "POST", {
        "items": [{"productId": product["id"], "quantity": 1}],
        "shippingAddress": "12 Smoke Test Road, Hyderabad, Telangana 500001"
    }, token=logged_in["accessToken"], retry_seconds=30)
    assert status == 201, f"Order creation returned {status}"
    assert order.get("items") and order["items"][0].get("productId") == product["id"], "Created order item mismatch"

    _, paid = request(f"/api/v1/orders/{order['id']}/payment", "POST", token=logged_in["accessToken"])
    assert paid.get("paymentStatus") == "PAID" and paid.get("status") == "CONFIRMED", "Payment did not confirm order"

    _, orders = request("/api/v1/orders", token=logged_in["accessToken"])
    assert any(item.get("id") == order["id"] for item in orders), "Created order missing from order history"
    print("PASS: catalogue -> registration -> login -> authenticated session -> order -> payment -> order history")


if __name__ == "__main__":
    main()
