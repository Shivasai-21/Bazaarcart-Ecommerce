import os
from fastapi import FastAPI, HTTPException
from pydantic import AliasChoices, BaseModel, Field
from sqlalchemy import create_engine, text

app = FastAPI(title="BazaarCart Inventory Service", version="1.2.0")
engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)


class Reservation(BaseModel):
    # Accept both the Python API's snake_case and Java/TypeScript camelCase.
    product_id: str = Field(
        min_length=1,
        max_length=80,
        validation_alias=AliasChoices("product_id", "productId"),
    )
    quantity: int = Field(gt=0, le=20)


@app.on_event("startup")
def initialize():
    with engine.begin() as conn:
        conn.execute(text("""CREATE TABLE IF NOT EXISTS inventory (
          product_id TEXT PRIMARY KEY,
          available_quantity INTEGER NOT NULL CHECK (available_quantity >= 0),
          reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0)
        )"""))
        conn.execute(text("""INSERT INTO inventory(product_id,available_quantity) VALUES
          ('P101',25),('P102',12),('P103',40),('P104',18),('P105',20),
          ('P106',35),('P107',14),('P108',22),('P109',30),('P110',24),
          ('P111',16),('P112',19),('P113',11),('P114',28),('P115',45)
          ON CONFLICT (product_id) DO NOTHING"""))


@app.get("/health")
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "UP", "service": "inventory-service"}
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Database unavailable") from exc


@app.get("/api/v1/inventory/{product_id}")
def get_stock(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            text("SELECT product_id,available_quantity,reserved_quantity FROM inventory WHERE product_id=:id"),
            {"id": product_id},
        ).mappings().first()
    if not row:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    return dict(row)


@app.post("/api/v1/inventory/reservations")
def reserve(request: Reservation):
    with engine.begin() as conn:
        row = conn.execute(
            text("""UPDATE inventory SET available_quantity=available_quantity-:qty,
              reserved_quantity=reserved_quantity+:qty
              WHERE product_id=:id AND available_quantity >= :qty
              RETURNING product_id,available_quantity,reserved_quantity"""),
            {"id": request.product_id, "qty": request.quantity},
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=409, detail="Insufficient stock or product not found")
        return {"reservation_status": "RESERVED", **dict(row), "quantity": request.quantity}


@app.post("/api/v1/inventory/reservations/release")
def release(request: Reservation):
    with engine.begin() as conn:
        row = conn.execute(
            text("""UPDATE inventory SET available_quantity=available_quantity+:qty,
              reserved_quantity=reserved_quantity-:qty
              WHERE product_id=:id AND reserved_quantity >= :qty
              RETURNING product_id,available_quantity,reserved_quantity"""),
            {"id": request.product_id, "qty": request.quantity},
        ).mappings().first()
        if not row:
            raise HTTPException(status_code=409, detail="Reservation not found or already released")
        return {"reservation_status": "RELEASED", **dict(row), "quantity": request.quantity}
