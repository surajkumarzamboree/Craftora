import requests
import json
import sys

BASE_URL = "http://localhost:8080/api/v1"

def run_integration_test():
    print("=" * 60)
    print("CRAFTORA PHASE 3 CROSS-PANEL INTEGRATION VERIFICATION")
    print("=" * 60)

    session = requests.Session()
    session.headers.update({"Accept": "application/json"})

    # 1. Fetch CSRF token
    csrf_res = session.get(f"{BASE_URL}/auth/csrf")
    assert csrf_res.status_code == 200, f"CSRF fetch failed: {csrf_res.text}"
    csrf_token = csrf_res.json()["data"]["csrf_token"]
    session.headers.update({"X-CSRF-Token": csrf_token})
    print(f"✓ Step 1: CSRF token acquired ({csrf_token[:10]}...)")

    # 2. Register a new Artisan Seller
    import random
    rand_id = random.randint(1000, 9999)
    seller_email = f"artisan_{rand_id}@craftorastore.in"
    reg_payload = {
        "name": f"Master Artisan {rand_id}",
        "email": seller_email,
        "password": "ArtisanPassword123!",
        "phone": "+919876543210",
        "shopName": f"Artisan Studio {rand_id}",
        "shopDescription": "Authentic handmade brass artifacts and terracotta pottery.",
        "businessAddress": "Plot 42, Craft Guild Lane",
        "city": "Varanasi",
        "state": "Uttar Pradesh",
        "postalCode": "221001"
    }

    reg_res = session.post(f"{BASE_URL}/auth/register/seller", json=reg_payload)
    assert reg_res.status_code == 200 or reg_res.status_code == 201, f"Registration failed: {reg_res.text}"
    reg_data = reg_res.json()["data"]
    seller_user_id = reg_data["user"]["id"]
    seller_profile_id = reg_data["sellerProfile"]["id"]
    verification_status = reg_data["sellerProfile"]["verification_status"]
    assert verification_status == "PENDING", f"Expected PENDING, got {verification_status}"
    print(f"✓ Step 2: Artisan Seller Registered (ID: {seller_user_id}, Profile ID: {seller_profile_id}, Status: {verification_status})")

    # 3. Verify Seller Profile Endpoint (Pending status)
    profile_res = session.get(f"{BASE_URL}/seller/profile")
    assert profile_res.status_code == 200, f"Profile fetch failed: {profile_res.text}"
    assert profile_res.json()["data"]["verification_status"] == "PENDING"
    print("✓ Step 3: Verified seller profile is PENDING curation approval")

    # 4. Authenticate as Admin to Approve the Seller
    admin_session = requests.Session()
    admin_csrf = admin_session.get(f"{BASE_URL}/auth/csrf").json()["data"]["csrf_token"]
    admin_session.headers.update({"Accept": "application/json", "X-CSRF-Token": admin_csrf})

    admin_login = admin_session.post(f"{BASE_URL}/auth/login", json={
        "email": "admin@craftora.in",
        "password": "Password123!"
    })
    assert admin_login.status_code == 200, f"Admin login failed: {admin_login.text}"
    print("✓ Step 4: Admin authenticated successfully")

    # 5. Admin Approves the Seller
    approve_res = admin_session.patch(f"{BASE_URL}/admin/sellers/{seller_profile_id}/approve")
    assert approve_res.status_code == 200, f"Admin approval failed: {approve_res.text}"
    print("✓ Step 5: Admin approved seller application")

    # 6. Verify Seller is now APPROVED
    profile_res_after = session.get(f"{BASE_URL}/seller/profile")
    assert profile_res_after.json()["data"]["verification_status"] == "APPROVED"
    print("✓ Step 6: Verified seller profile status transitioned to APPROVED")

    # 7. Seller lists a new product draft
    product_payload = {
        "name": f"Handcrafted Brass Diya Lamp {rand_id}",
        "categoryId": 1,
        "description": "Authentic sand-cast solid brass diya with intricate filigree edging, hand-carved by master artisans.",
        "shortDescription": "Solid brass traditional diya lamp.",
        "price": 850.00,
        "salePrice": 750.00,
        "sku": f"BRASS-DIYA-{rand_id}",
        "stockQuantity": 15
    }
    prod_create_res = session.post(f"{BASE_URL}/seller/products", json=product_payload)
    assert prod_create_res.status_code == 201, f"Product creation failed: {prod_create_res.text}"
    product_id = prod_create_res.json()["data"]["id"]
    moderation_status = prod_create_res.json()["data"]["moderation_status"]
    assert moderation_status == "DRAFT", f"Expected DRAFT, got {moderation_status}"
    print(f"✓ Step 7: Draft craft product created (ID: {product_id}, Moderation: {moderation_status})")

    # 8. Seller submits product for review
    submit_res = session.post(f"{BASE_URL}/seller/products/{product_id}/submit-review")
    assert submit_res.status_code == 200, f"Submit review failed: {submit_res.text}"
    mod_status_submitted = submit_res.json()["data"]["moderation_status"]
    assert mod_status_submitted == "PENDING", f"Expected PENDING, got {mod_status_submitted}"
    print(f"✓ Step 8: Product submitted for moderation (Status: {mod_status_submitted})")

    # 9. Admin moderates and approves the product
    mod_approve_res = admin_session.patch(f"{BASE_URL}/admin/products/{product_id}/approve")
    assert mod_approve_res.status_code == 200, f"Product moderation approval failed: {mod_approve_res.text}"
    print("✓ Step 9: Admin moderated and approved the craft product")

    # 10. Seller updates stock quantity
    stock_res = session.patch(f"{BASE_URL}/seller/products/{product_id}/stock", json={"stockQuantity": 25})
    assert stock_res.status_code == 200, f"Stock update failed: {stock_res.text}"
    assert stock_res.json()["data"]["stock_quantity"] == 25
    print("✓ Step 10: Inventory adjusted to 25 units")

    # 11. Test Seller Dashboard Metrics
    dash_res = session.get(f"{BASE_URL}/seller/dashboard/overview")
    assert dash_res.status_code == 200, f"Dashboard overview failed: {dash_res.text}"
    overview = dash_res.json()["data"]
    print(f"✓ Step 11: Seller Dashboard Telemetry Verified (Active products: {overview['active_products_count']}, Total units sold: {overview['total_units_sold']})")

    # 12. Test Existing Approved Seller (Priya Sharma - seller_id 2) Order Fulfillment
    priya_session = requests.Session()
    priya_csrf = priya_session.get(f"{BASE_URL}/auth/csrf").json()["data"]["csrf_token"]
    priya_session.headers.update({"Accept": "application/json", "X-CSRF-Token": priya_csrf})
    priya_login = priya_session.post(f"{BASE_URL}/auth/login", json={
        "email": "priya@craftora.in",
        "password": "Password123!"
    })
    assert priya_login.status_code == 200, f"Priya login failed: {priya_login.text}"
    print("✓ Step 12: Approved demo seller Priya Sharma authenticated")

    # 13. Query Priya's orders
    orders_res = priya_session.get(f"{BASE_URL}/seller/orders?page=1&limit=5")
    assert orders_res.status_code == 200, f"Orders query failed: {orders_res.text}"
    orders_data = orders_res.json()["data"]
    assert len(orders_data) > 0, "Expected at least 1 order for Priya"
    sample_order = orders_data[0]
    order_id = sample_order["id"]
    print(f"✓ Step 13: Retrieved Priya's orders list (Found {len(orders_data)} orders, Sample Order ID: {order_id})")

    # 14. Query order details and line-item fulfillment
    order_detail_res = priya_session.get(f"{BASE_URL}/seller/orders/{order_id}")
    assert order_detail_res.status_code == 200, f"Order detail fetch failed: {order_detail_res.text}"
    order_detail = order_detail_res.json()["data"]
    items = order_detail["items"]
    assert len(items) > 0, "Expected items in order detail"
    sample_item = items[0]
    item_id = sample_item["id"]
    current_status = sample_item["fulfillment_status"]
    print(f"✓ Step 14: Inspected line item #{item_id} (Current status: {current_status})")

    # 15. Update line-item status progression
    next_status = "PROCESSING" if current_status == "PENDING" else ("SHIPPED" if current_status == "PROCESSING" else "DELIVERED")
    item_update_res = priya_session.patch(f"{BASE_URL}/seller/orders/{order_id}/items/{item_id}/status", json={
        "status": next_status
    })
    assert item_update_res.status_code == 200, f"Line-item status update failed: {item_update_res.text}"
    print(f"✓ Step 15: Updated item #{item_id} fulfillment status from {current_status} -> {next_status}")

    # 16. Verify Reports and CSV exports
    sales_rep = priya_session.get(f"{BASE_URL}/seller/reports/sales")
    assert sales_rep.status_code == 200, "Sales report JSON failed"
    products_rep = priya_session.get(f"{BASE_URL}/seller/reports/products")
    assert products_rep.status_code == 200, "Products report JSON failed"
    orders_rep = priya_session.get(f"{BASE_URL}/seller/reports/orders")
    assert orders_rep.status_code == 200, "Orders report JSON failed"

    csv_sales = priya_session.get(f"{BASE_URL}/seller/reports/sales?format=csv")
    assert csv_sales.status_code == 200 and "Date" in csv_sales.text, "Sales CSV export failed"
    csv_products = priya_session.get(f"{BASE_URL}/seller/reports/products?format=csv")
    assert csv_products.status_code == 200 and "Product ID" in csv_products.text, "Products CSV export failed"
    csv_orders = priya_session.get(f"{BASE_URL}/seller/reports/orders?format=csv")
    assert csv_orders.status_code == 200 and "Order Number" in csv_orders.text, "Orders CSV export failed"
    print("✓ Step 16: All 3 seller reports and CSV exports verified successfully")

    print("=" * 60)
    print("ALL 16 CROSS-PANEL INTEGRATION WORKFLOW CHECKS PASSED!")
    print("=" * 60)

if __name__ == "__main__":
    run_integration_test()
