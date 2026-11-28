# Checkout Flow & Transaction Protocol

Craftora supports a multi-seller transactional checkout architecture ensuring zero overselling and full auditability.

```
       [ Customer Shopping Bag ]
                   │
                   ▼
       [ Address Selection / Addition ]
                   │
                   ▼
       [ POST /checkout/preview ] ◄── (Verifies Stock, Calculates Totals)
                   │
                   ▼
    [ Payment Selection (COD / Online Sim) ]
                   │
                   ▼
     [ Generate UUID Idempotency Key ]
                   │
                   ▼
       [ POST /checkout/place-order ]
                   │
         ┌─────────┴─────────┐
         ▼                   ▼
  [ DEMO_ONLINE ]     [ CASH_ON_DELIVERY ]
         │                   │
         ▼                   ▼
 [ Simulation Gate ]   [ Immediate Success ]
         │                   │
         └─────────┬─────────┘
                   ▼
        [ /orders/success/[id] ]
                   │
                   ▼
   [ Multi-Seller Independent Fulfillment ]
```

## 1. Idempotency Key Mechanism
To prevent accidental double orders or duplicated credit card/UPI charges on high latency connections:
- A unique UUID (`crypto.randomUUID()`) is passed in both the request body (`idempotencyKey`) and the `X-Idempotency-Key` HTTP header.
- The PHP backend records this key. If the patron retries the exact same submission, the server safely replays the established order without duplicate inventory deduction or additional financial records.

## 2. Multi-Seller Line-Item Independence
- Even when a patron orders goods from three different artisan workshops in a single transaction, the order generates independent `order_details` records grouped by `seller_id`.
- Sellers see only their respective items in the Seller Studio (`http://localhost:4001`) and update tracking separately.
- Customers track each item's progression (`PENDING` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED`) in real time on `/account/orders/[id]`.
