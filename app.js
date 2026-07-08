import crypto from "crypto";

const tenantMiddleware = (req, res, next) => {
  // Tenant ID from JWT claims, API key metadata, or header
  const tenantId = req.user?.tenantId || req.headers["x-tenant-id"];

  if (!tenantId) {
    return res.status(401).json({ error: "Tenant ID required" });
  }

  // Attach to request for downstream isolation
  req.tenantId = tenantId;
  req.requestId = crypto.randomUUID();

  // All queries must include tenantId filter
  res.locals.tenantFilter = { tenantId };

  next();
};

export default tenantMiddleware;
