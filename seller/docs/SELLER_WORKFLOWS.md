# Craftora Seller Studio — Business Workflows

## 1. Artisan Onboarding & Verification Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Artisan as Artisan Seller
    participant Studio as Seller Studio (Port 4001)
    participant Backend as PHP Backend (Port 8080)
    actor Admin as Admin Curation (Port 4010)

    Artisan->>Studio: Completes 3-step Registration Wizard
    Studio->>Backend: POST /api/v1/auth/register/seller
    Backend-->>Studio: Account Created (verification_status: PENDING)
    Studio->>Artisan: Redirects to /verification (Pending Screen)
    Note over Artisan,Studio: Operational routes (/products, /orders) locked
    Admin->>Backend: GET /api/v1/admin/sellers/pending
    Admin->>Backend: PATCH /api/v1/admin/sellers/{id}/approve
    Backend-->>Studio: Status updated to APPROVED
    Artisan->>Studio: Enters /dashboard (Full Studio Unlocked)
```

## 2. Craft Product Listing & Moderation Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Seller creates listing
    DRAFT --> PENDING: Seller uploads photos & submits review
    PENDING --> APPROVED: Admin approves craft
    PENDING --> REJECTED: Admin rejects with curator feedback
    REJECTED --> PENDING: Seller addresses feedback & resubmits
    APPROVED --> ACTIVE: Product published to storefront
    ACTIVE --> INACTIVE: Seller temporarily hides listing
    INACTIVE --> ACTIVE: Seller re-enables listing
```

## 3. Multi-Seller Line-Item Fulfillment Workflow

In Craftora, customer orders may contain items from multiple independent sellers. Each seller fulfills only their assigned items:

```mermaid
stateDiagram-v2
    [*] --> PENDING: Order placed & payment confirmed
    PENDING --> PROCESSING: Seller starts packaging item
    PROCESSING --> SHIPPED: Seller dispatches parcel via courier
    SHIPPED --> DELIVERED: Parcel delivered to customer
    PENDING --> CANCELLED: Out of stock / unable to fulfill
    PROCESSING --> CANCELLED: Order cancelled
```

---

## 4. Financial Settlement & Earnings Lifecycle

1. **Transaction:** Customer purchases product at retail price.
2. **Gross Sales:** Full line-item total credited to workshop ledger.
3. **Marketplace Fee:** 10% platform facilitation commission calculated transparently.
4. **Settlement:** Net earnings (Gross - 10%) automatically queued for weekly Tuesday NEFT/IMPS bank transfer post-delivery.
