# Mini-SaaS Corp 1.0 - Universal Enterprise Backend + Dashboard

**Production-grade, white-label multi-tenant SaaS platform**

Built for Empire Solutions. Enterprise security baked in. Ship it, customize it, sell it.

---

## 🚀 What You Get

✅ **Multi-tenant architecture** - Complete data isolation per tenant
✅ **Enterprise security** - AES-256 encryption at rest, TLS in transit
✅ **Immutable audit logging** - SOC 2 compliant event tracking
✅ **Role-Based Access Control (RBAC)** - Admin, Manager, Viewer roles
✅ **Self-healing middleware** - Automatic error recovery
✅ **Production dashboard** - Full working React UI
✅ **JWT + API key auth** - Dual-mode authentication
✅ **Stripe payments addon** - Optional payment processing
✅ **Fully tested** - Complete test suite included

---

## 📋 Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB (cloud or local)
- npm or yarn

### 2. Backend Setup

```bash
# Clone/extract the project
cd micro-saas-universal

# Install dependencies
npm install

# Copy environment file and configure
cp .env.example .env

# Edit .env with your MongoDB URI and JWT secrets
nano .env

# Generate secure JWT secrets (run in Node):
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Start development server
npm run dev

# Server runs on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev

# Dashboard opens on http://localhost:3000
```

### 4. Test Login Credentials

**Demo Account (auto-created on first register):**
- Email: `demo@example.com`
- Password: `Demo123!`
- Register at login page (creates tenant + admin user)

---

## 🏗️ Architecture Overview

### Backend Stack
- **Express.js** - Lightweight web framework
- **MongoDB** - Multi-tenant document store with tenant indexes
- **JWT** - Stateless authentication
- **Zod** - Input validation (OWASP Top 10 defense)
- **AES-256** - Data encryption at rest
- **Immutable Audit Logs** - Permanent event tracking

### Frontend Stack
- **React 18** - Modern UI library
- **Vite** - Lightning-fast bundler
- **Axios** - HTTP client
- **CSS Grid/Flexbox** - Responsive design

### API Routes

#### Public (No Auth Required)
```
POST /api/v1/auth/register     - Create account + tenant
POST /api/v1/auth/login         - Login (returns JWT)
POST /api/v1/auth/refresh       - Refresh expired token
GET  /health                    - Health check
```

#### Protected (JWT Required + Tenant Isolation)
```
GET    /api/v1/settings         - Get tenant settings
PATCH  /api/v1/settings         - Update settings (admin only)

GET    /api/v1/audit            - Get audit logs (audit permission)
GET    /api/v1/rbac/users       - Get all users (admin only)
PATCH  /api/v1/rbac/users/:id   - Update user role (admin only)
```

#### Webhooks
```
POST /api/v1/webhooks/stripe    - Stripe webhook (raw body)
```

---

## 🔐 Security Features

### Multi-Tenant Isolation
- Every query filters by `tenantId`
- Database indexes enforce isolation
- No cross-tenant data access possible

### Encryption
- AES-256-CBC for sensitive data at rest
- TLS 1.3 in transit (HTTPS)
- Secure key rotation ready

### RBAC (Role-Based Access Control)
```
Admin:   Full access (can edit settings, view audit, manage users)
Manager: Limited access (can edit settings)
Viewer:  Read-only access
```

### Audit Logging
- Immutable records (cannot be deleted or modified)
- Tracks: user ID, action, resource, IP, timestamp, changes
- Ready for compliance audits (SOC 2, ISO 27001)

### Input Validation
- Zod schemas on all endpoints
- No SQL/NoSQL injection
- XSS-safe output encoding

### Self-Healing
- Automatic database reconnection on failure
- Error threshold monitoring
- Graceful degradation

---

## 📊 Database Schema

### Users Collection
```javascript
{
  id: String (unique),
  tenantId: String (indexed),
  email: String,
  passwordHash: String (bcrypt),
  role: "admin" | "manager" | "viewer",
  permissions: {
    canEditSettings: Boolean,
    canViewAudit: Boolean,
    canManageUsers: Boolean,
    canAccessAPI: Boolean
  },
  lastLogin: Date,
  createdAt: Date
}
```

### Settings Collection
```javascript
{
  id: String (unique),
  tenantId: String (indexed),
  applicationName: String,
  description: String,
  config: Mixed,
  features: {
    enableFeature1: Boolean,
    enableFeature2: Boolean,
    enableFeature3: Boolean
  },
  billing: {
    monthlyQuota: Number,
    currentUsage: Number,
    stripeCustomerId: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Audit Log Collection (Immutable)
```javascript
{
  id: String (unique),
  tenantId: String (indexed),
  userId: String,
  action: String,
  resourceType: String,
  resourceId: String,
  changes: { before: Mixed, after: Mixed },
  sourceIP: String,
  userAgent: String,
  status: "success" | "failure",
  createdAt: Date (immutable)
}
```

---

## 🚀 Deployment

### Option 1: Docker

```bash
# Build image
docker build -t mini-saas:latest .

# Run container
docker run -p 5000:5000 \
  -e MONGO_URI="your_mongo_uri" \
  -e JWT_ACCESS_SECRET="your_secret" \
  -e JWT_REFRESH_SECRET="your_secret" \
  mini-saas:latest
```

### Option 2: Railway/Render

1. Push to GitHub
2. Connect repo to Railway/Render
3. Set environment variables
4. Deploy (one-click)

### Option 3: Node.js Hosting (Heroku, AWS, GCP)

```bash
npm install -g pm2
pm2 start server.js --name "mini-saas"
pm2 save
```

---

## 📦 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | ✅ | MongoDB connection string |
| `JWT_ACCESS_SECRET` | ✅ | Secret for access tokens (32+ chars) |
| `JWT_REFRESH_SECRET` | ✅ | Secret for refresh tokens (32+ chars) |
| `PORT` | ❌ | Server port (default: 5000) |
| `NODE_ENV` | ❌ | Environment (development/production) |
| `FRONTEND_URL` | ❌ | Frontend URL for CORS (default: http://localhost:3000) |
| `STRIPE_SECRET_KEY` | ❌ | Stripe secret (for payments addon) |
| `STRIPE_WEBHOOK_SECRET` | ❌ | Stripe webhook secret |
| `ENCRYPTION_KEY` | ❌ | 64-char hex key for AES-256 |

---

## 🧪 Testing

```bash
# Run test suite
npm run test

# Tests cover:
# - Authentication (register, login, refresh)
# - Settings CRUD
# - Audit logging
# - RBAC enforcement
# - Tenant isolation
# - Error handling
```

---

## 📝 API Examples

### Register
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123",
    "tenantName": "My Company"
  }'
```

Response:
```json
{
  "status": "success",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": "uuid", "email": "user@example.com", "role": "admin" }
  }
}
```

### Get Settings (Authenticated)
```bash
curl -X GET http://localhost:5000/api/v1/settings \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "X-Tenant-ID: tenant-uuid"
```

### Update Settings
```bash
curl -X PATCH http://localhost:5000/api/v1/settings \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "X-Tenant-ID: tenant-uuid" \
  -H "Content-Type: application/json" \
  -d '{
    "applicationName": "My Updated App",
    "features": { "enableFeature1": true }
  }'
```

### View Audit Logs
```bash
curl -X GET "http://localhost:5000/api/v1/audit?limit=20&skip=0" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "X-Tenant-ID: tenant-uuid"
```

---

## 🛠️ Customization

### Add a New Feature

1. **Create model** (e.g., `models/feature.model.js`):
```javascript
const featureSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  tenantId: { type: String, required: true, index: true },
  name: String,
  createdAt: { type: Date, default: Date.now, index: true }
});
```

2. **Create controller** (e.g., `controllers/feature.controller.js`):
```javascript
export const getFeatures = catchAsync(async (req, res, next) => {
  const features = await Feature.find({ tenantId: req.tenantId });
  res.status(200).json({ status: "success", data: features });
});
```

3. **Create routes** (e.g., `routes/feature.routes.js`):
```javascript
router.get("/", getFeatures);
router.post("/", createFeature);
```

4. **Add to app.js**:
```javascript
import featureRoutes from "./routes/feature.routes.js";
app.use("/api/v1/features", authMiddleware, featureRoutes);
```

---

## 🤝 Support & Next Steps

**What's Included:**
- ✅ Complete backend API
- ✅ Production dashboard UI
- ✅ Multi-tenant isolation
- ✅ Encryption at rest
- ✅ Audit logging
- ✅ RBAC framework
- ✅ Self-healing middleware
- ✅ Stripe addon ready

**Next Steps:**
1. Deploy to your server
2. Customize business logic (add your product's features)
3. White-label the dashboard UI
4. Add Stripe/payment processing (optional)
5. List on Whop/PayHip with demo link

---

## 📄 License

Proprietary - Empire Solutions. All rights reserved.

---

**Version:** 1.0.0 | **Updated:** 2026-07 | **Enterprise Grade** ✅
