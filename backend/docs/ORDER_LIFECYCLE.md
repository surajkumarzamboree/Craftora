# Craftora Order Lifecycle & State Machine

**Academic Project:** Web-Based Handmade Products Selling Platform (BCA BCSP-064)

---

## 1. Order Item Fulfillment State Machine

Individual order items (`order_details`) represent products purchased from specific artisan sellers. Each seller fulfills their own items independently through the following allowed state transitions:

```mermaid
stateDiagram-v2
    [*] --> PENDING : Checkout Placed
    PENDING --> CONFIRMED : Seller Confirms Item
    CONFIRMED --> PROCESSING : Handcrafting / Packaging
    PROCESSING --> SHIPPED : Dispatched with Courier
    SHIPPED --> DELIVERED : Delivered to Customer
    DELIVERED --> [*]

    PENDING --> CANCELLED : Customer or Seller Cancel
    CONFIRMED --> CANCELLED : Customer or Seller Cancel
    PROCESSING --> CANCELLED : Seller or Admin Cancel
    CANCELLED --> [*]
```

### Transition Enforcement Rules:
- Forward progression only: `PENDING` -> `CONFIRMED` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED`.
- `SHIPPED` and `DELIVERED` items cannot be cancelled by the customer.
- Terminal states: `DELIVERED` and `CANCELLED` cannot transition backward.
- When an item is cancelled, stock is restored to `products.stock_quantity` exactly once, and an `inventory_movements` record (`ORDER_CANCELLATION_RESTORE`) is saved.

---

## 2. Parent Order Status Derivation Rules

The master order (`orders.order_status`) status is dynamically derived from all child order items:

| Child Items Condition | Master Order Status |
|---|---|
| All items are `PENDING` | `PENDING` |
| Some items confirmed, others pending | `CONFIRMED` |
| Any item is `PROCESSING` | `PROCESSING` |
| Some items shipped, others pending/processing | `PARTIALLY_SHIPPED` |
| All active items are `SHIPPED` | `SHIPPED` |
| Some items delivered, others in transit | `PARTIALLY_DELIVERED` |
| All active items are `DELIVERED` | `DELIVERED` |
| Some items cancelled, but remaining items active | `PARTIALLY_CANCELLED` |
| All items in order are `CANCELLED` | `CANCELLED` |

---

## 3. Transactional Checkout Engine

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant API as Craftora API
    participant DB as MySQL InnoDB

    Customer->>API: POST /api/v1/checkout/place-order
    API->>DB: Check & acquire Idempotency Key
    API->>DB: BEGIN TRANSACTION
    API->>DB: Lock Cart Items (SELECT FOR UPDATE)
    API->>DB: Lock Products (ORDER BY id ASC FOR UPDATE)
    Note over API,DB: Revalidate stock, prices, categories & seller status
    API->>DB: Insert Master Order (orders)
    API->>DB: Insert Order Details (order_details snapshot)
    API->>DB: Atomic Stock Deduction (products)
    API->>DB: Record Inventory Movements (inventory_movements)
    API->>DB: Create Payment Record (payments)
    API->>DB: Record Initial History (order_status_history)
    API->>DB: Clear Cart (cart)
    API->>DB: Associate Order to Idempotency Record
    API->>DB: COMMIT TRANSACTION
    API-->>Customer: Return Complete Order (201 Created)
```
