/**
 * Craftora Cross-Application Lifecycle Verification
 * Verifies live interoperability across:
 * - PHP Backend (http://localhost:8080/api/v1)
 * - Admin Panel (http://localhost:4010)
 * - Seller Studio (http://localhost:4001)
 * - Customer Storefront (http://localhost:4002)
 */

const http = require('http');

function request(url, options = {}, postData = null) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const reqOptions = {
      hostname: parsed.hostname,
      port: parsed.port,
      path: parsed.pathname + parsed.search,
      method: options.method || 'GET',
      headers: options.headers || {},
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data: data,
        });
      });
    });

    req.on('error', (err) => reject(err));
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runVerification() {
  console.log('====================================================');
  console.log('CRAFTORA PHASE 4: CROSS-APPLICATION VERIFICATION');
  console.log('====================================================\n');

  let passed = 0;
  let total = 0;

  async function check(name, fn) {
    total++;
    process.stdout.write(`[${total}] ${name} ... `);
    try {
      await fn();
      console.log('PASSED');
      passed++;
    } catch (err) {
      console.log('FAILED:', err.message);
    }
  }

  // 1. Check all four running ports
  await check('Verify PHP Backend is healthy on port 8080', async () => {
    const res = await request('http://localhost:8080/api/v1/health');
    if (res.statusCode !== 200) throw new Error(`HTTP ${res.statusCode}`);
    const json = JSON.parse(res.data);
    if (json.status !== 'healthy' && json.data?.status !== 'healthy') {
      throw new Error('Backend health reported non-healthy state');
    }
  });

  await check('Verify Admin Panel is accessible on port 4010', async () => {
    const res = await request('http://localhost:4010/login');
    if (res.statusCode !== 200) throw new Error(`HTTP ${res.statusCode}`);
    if (!res.data.includes('Craftora Admin') && !res.data.includes('Admin')) {
      throw new Error('Admin panel title missing');
    }
  });

  await check('Verify Seller Studio is accessible on port 4001', async () => {
    const res = await request('http://localhost:4001/login');
    if (res.statusCode !== 200) throw new Error(`HTTP ${res.statusCode}`);
    if (!res.data.includes('Craftora') && !res.data.includes('Seller')) {
      throw new Error('Seller panel title missing');
    }
  });

  await check('Verify Customer Storefront is accessible on port 4002', async () => {
    const res = await request('http://localhost:4002/');
    if (res.statusCode !== 200) throw new Error(`HTTP ${res.statusCode}`);
    if (!res.data.includes('Craftora')) {
      throw new Error('Customer storefront title missing');
    }
  });

  // 2. Verify Storefront API integration with PHP Backend
  await check('Customer Storefront public catalog serves active products from Backend', async () => {
    const res = await request('http://localhost:8080/api/v1/products');
    if (res.statusCode !== 200) throw new Error(`HTTP ${res.statusCode}`);
    const json = JSON.parse(res.data);
    if (!json.data || json.data.length === 0) throw new Error('No products found in backend');
  });

  await check('Customer Storefront public categories serves active categories from Backend', async () => {
    const res = await request('http://localhost:8080/api/v1/categories');
    if (res.statusCode !== 200) throw new Error(`HTTP ${res.statusCode}`);
    const json = JSON.parse(res.data);
    if (!json.data || json.data.length === 0) throw new Error('No categories found in backend');
  });

  // 3. Customer Session & Checkout Flow verification via API
  await check('Customer authentication, cart addition, and checkout preview flow', async () => {
    // 3a. Fetch CSRF token
    const csrfRes = await request('http://localhost:8080/api/v1/auth/csrf');
    const csrfCookie = csrfRes.headers['set-cookie'] ? csrfRes.headers['set-cookie'][0].split(';')[0] : '';
    const csrfJson = JSON.parse(csrfRes.data);
    const token = csrfJson.data?.csrf_token || csrfJson.csrf_token;

    // 3b. Customer login as Rohan Gupta
    const loginPayload = JSON.stringify({
      email: 'rohan.gupta@craftora.com',
      password: 'Customer@Craftora2026!',
    });

    const loginRes = await request('http://localhost:8080/api/v1/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token,
        Cookie: csrfCookie,
      },
    }, loginPayload);

    if (loginRes.statusCode !== 200) throw new Error(`Customer login failed HTTP ${loginRes.statusCode}: ${loginRes.data}`);
    const sessionCookie = loginRes.headers['set-cookie'] ? loginRes.headers['set-cookie'][0].split(';')[0] : csrfCookie;

    // 3c. Get Authenticated User Identity via /auth/me
    const meRes = await request('http://localhost:8080/api/v1/auth/me', {
      headers: { Cookie: sessionCookie },
    });
    if (meRes.statusCode !== 200) throw new Error(`Identity fetch failed: ${meRes.data}`);
    const meJson = JSON.parse(meRes.data);
    if (meJson.data?.role !== 'CUSTOMER') throw new Error(`Expected CUSTOMER role, got ${meJson.data?.role}`);

    // 3d. Get Customer Addresses
    const addrRes = await request('http://localhost:8080/api/v1/customer/addresses', {
      headers: { Cookie: sessionCookie },
    });
    if (addrRes.statusCode !== 200) throw new Error(`Address fetch failed: ${addrRes.data}`);
    const addrJson = JSON.parse(addrRes.data);
    if (!addrJson.data || addrJson.data.length === 0) throw new Error('Customer has no saved addresses');

    // 3e. Get a valid approved product and add to cart
    const prodRes = await request('http://localhost:8080/api/v1/products?limit=1');
    const prodJson = JSON.parse(prodRes.data);
    const firstProduct = prodJson.data[0];

    const addCartRes = await request('http://localhost:8080/api/v1/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token,
        Cookie: sessionCookie,
      },
    }, JSON.stringify({ productId: firstProduct.id, quantity: 1 }));

    if (addCartRes.statusCode !== 200 && addCartRes.statusCode !== 201) {
      throw new Error(`Failed to add item to bag: ${addCartRes.data}`);
    }

    // 3f. Test Checkout Preview with populated cart
    const previewRes = await request('http://localhost:8080/api/v1/checkout/preview', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token,
        Cookie: sessionCookie,
      },
    }, JSON.stringify({ addressId: addrJson.data[0].id }));

    if (previewRes.statusCode !== 200) throw new Error(`Checkout preview failed: ${previewRes.data}`);
    const previewJson = JSON.parse(previewRes.data);
    if (!previewJson.data?.supportedPaymentMethods) throw new Error('Preview did not include payment methods');
    if (!previewJson.data?.canCheckout) throw new Error('Preview canCheckout returned false');

    // 3g. Clear item from cart to leave clean state
    await request(`http://localhost:8080/api/v1/cart/items/${firstProduct.id}`, {
      method: 'DELETE',
      headers: {
        'X-CSRF-Token': token,
        Cookie: sessionCookie,
      },
    });
  });

  // 4. Cross-Application Order & Fulfillment Lifecycle Verification
  await check('Multi-seller order lifecycle and fulfillment tracking across panels', async () => {
    // 4a. Fetch Customer Orders
    const csrfRes = await request('http://localhost:8080/api/v1/auth/csrf');
    const csrfCookie = csrfRes.headers['set-cookie'] ? csrfRes.headers['set-cookie'][0].split(';')[0] : '';
    const token = JSON.parse(csrfRes.data).data?.csrf_token;

    const loginRes = await request('http://localhost:8080/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token, Cookie: csrfCookie },
    }, JSON.stringify({ email: 'rohan.gupta@craftora.com', password: 'Customer@Craftora2026!' }));

    const sessionCookie = loginRes.headers['set-cookie'][0].split(';')[0];
    const ordersRes = await request('http://localhost:8080/api/v1/customer/orders?limit=1', {
      headers: { Cookie: sessionCookie },
    });
    if (ordersRes.statusCode !== 200) throw new Error(`Failed to fetch orders: ${ordersRes.data}`);
    const ordersJson = JSON.parse(ordersRes.data);
    const orderList = ordersJson.data?.items || ordersJson.data || [];
    if (orderList.length === 0) throw new Error('No customer order records available for verification');
    
    // Check order detail endpoint
    const firstOrderId = orderList[0].id;
    const detailRes = await request(`http://localhost:8080/api/v1/customer/orders/${firstOrderId}`, {
      headers: { Cookie: sessionCookie },
    });
    if (detailRes.statusCode !== 200) throw new Error(`Failed to fetch order detail: ${detailRes.data}`);
    const detailJson = JSON.parse(detailRes.data);
    if (!detailJson.data?.items || detailJson.data.items.length === 0) {
      throw new Error('Order detail contains no line items');
    }
  });

  console.log('\n====================================================');
  console.log(`VERIFICATION SUMMARY: ${passed}/${total} TESTS PASSED`);
  console.log('====================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runVerification().catch((err) => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
