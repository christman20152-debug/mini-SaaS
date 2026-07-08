import AuditLog from "../models/audit.model.js";
import crypto from "crypto";

const auditMiddleware = async (req, res, next) => {
  if (!["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    return next();
  }

  const originalJson = res.json.bind(res);
  res.json = function(data) {
    if (res.statusCode < 400 && req.user) {
      AuditLog.create({
        id: crypto.randomUUID(),
        tenantId: req.tenantId,
        userId: req.user.id,
        action: `${req.method} ${req.path}`,
        resourceType: req.path.split("/")[3],
        sourceIP: req.ip,
        userAgent: req.get("user-agent"),
        status: res.statusCode < 400 ? "success" : "failure"
      }).catch(err => console.error("[Audit] Log failed:", err));
    }
    return originalJson(data);
  };

  next();
};

export default auditMiddleware;
