# Craftora Frontend Integration Contract

**Academic Project:** Web-Based Handmade Products Selling Platform (BCA BCSP-064)  
**Target Applications:**
- Craftora Admin Panel (`http://localhost:4000`)
- Craftora Seller Panel (`http://localhost:4001`)
- Craftora Customer Storefront (`http://localhost:4002`)

---

## 1. Network & Port Configuration

| Service | Port | Base URL |
|---|---|---|
| PHP REST Backend | 8080 | `http://localhost:8080/api/v1` |
| Admin Panel | 4000 | `http://localhost:4000` |
| Seller Panel | 4001 | `http://localhost:4001` |
| Customer Storefront | 4002 | `http://localhost:4002` |

---

## 2. HTTP Client Configuration

### Fetch API
```javascript
const API_BASE = "http://localhost:8080/api/v1";

async function apiRequest(endpoint, options = {}) {
  const headers = {
    "Accept": "application/json",
    ...(options.headers || {})
  };

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: "include", // MANDATORY: Sends craftora_session cookie
  });

  const data = await response.json();
  if (!response.ok) {
    throw data; // Structured ErrorResponse
  }
  return data;
}
```

### Axios Configuration
```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1",
  withCredentials: true, // MANDATORY: Sends craftora_session cookie
  headers: {
    "Accept": "application/json",
  }
});

export default api;
```

---

## 3. Authentication & CSRF Handshake Workflow

1. **Check Session on App Load:**
   ```javascript
   try {
     const res = await apiRequest("/auth/me");
     // User is authenticated: res.data.user
   } catch (err) {
     // User is guest: prompt login / registration
   }
   ```

2. **Acquire CSRF Token before State Mutations:**
   ```javascript
   const csrfRes = await apiRequest("/auth/csrf");
   const csrfToken = csrfRes.data.csrfToken;
   // Attach 'X-CSRF-Token': csrfToken to POST/PATCH/DELETE requests
   ```

---

## 4. Standard Response Formats

### Successful Response (HTTP 200/201)
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### Paginated Listing (HTTP 200)
```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

### Validation Error (HTTP 422)
```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": {
    "email": ["A valid email address is required."],
    "price": ["Product price must be a positive number."]
  }
}
```

---

## 5. File Uploads (Product Images & Shop Logos)

Uploads must be sent as `multipart/form-data`:
```javascript
const formData = new FormData();
formData.append("image", fileInput.files[0]);
formData.append("altText", "Handcrafted clay teacup");

const res = await fetch("http://localhost:8080/api/v1/seller/products/1/images", {
  method: "POST",
  headers: {
    "X-CSRF-Token": csrfToken,
    // Do NOT set Content-Type header manually; browser sets boundary automatically
  },
  body: formData,
  credentials: "include",
});
```

Image URLs are returned as `/api/v1/media/{path}` (e.g. `/api/v1/media/products/3f8a...jpg`).  
Prefix with backend origin for rendering: `http://localhost:8080/api/v1/media/products/3f8a...jpg`.
