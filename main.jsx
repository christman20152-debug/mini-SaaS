import express from "express";
import cors from "cors";
import { attachSelfHealErrorHandler } from "./utils/selfHeal.js";
import tenantMiddleware from "./middleware/tenant.middleware.js";
import authMiddleware from "./middleware/auth.middleware.js";
import rateLimiter from "./middleware/rate-limiter.middleware.js";
import securityMiddleware from "./middleware/security.middleware.js";
import auditMiddleware from "./middleware/audit.middleware.js";

import authRoutes from "./routes/auth.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import auditRoutes from "./routes/audit.routes.js";
import rbacRoutes from "./routes/rbac.routes.js";
import { verifyAndHandleWebhook } from "./addons/payments-stripe/stripe-service.js";

const app = express();

// Webhook (raw body) before JSON middleware
app.post(
  "/api/v1/webhooks/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    try {
      const result = await verifyAndHandleWebhook(req.body, sig);
      res.status(200).json({ received: true, ...result });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// Security + CORS
app.use(securityMiddleware);
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting
app.use("/api/v1/", rateLimiter);

// Tenant isolation (required for all routes)
app.use("/api/v1/", tenantMiddleware);

// Audit logging (after tenant, before auth)
app.use("/api/v1/", auditMiddleware);

// Public routes (no auth required)
app.use("/api/v1/auth", authRoutes);

// Protected routes (JWT required)
app.use("/api/v1/settings", authMiddleware, settingsRoutes);
app.use("/api/v1/audit", authMiddleware, auditRoutes);
app.use("/api/v1/rbac", authMiddleware, rbacRoutes);

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

// Global error handler (catch-all)
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack })
  });
});

// Self-heal error handler (must be last)
attachSelfHealErrorHandler(app);

export default app;
