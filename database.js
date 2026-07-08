import AuditLog from "../models/audit.model.js";
import { AppError } from "../utils/errors.js";
import catchAsync from "../utils/catchAsync.js";

export const getAuditLogs = catchAsync(async (req, res, next) => {
  const { tenantId, user } = req;
  
  if (user.role !== "admin" && !user.permissions?.canViewAudit) {
    return next(new AppError("Insufficient permissions to view audit logs", 403));
  }
  
  const { limit = 50, skip = 0 } = req.query;
  
  const logs = await AuditLog.find({ tenantId })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(skip));
  
  const total = await AuditLog.countDocuments({ tenantId });
  
  res.status(200).json({ status: "success", data: { logs, total, limit, skip } });
});
