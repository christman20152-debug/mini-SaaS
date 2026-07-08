import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/user.model.js";
import Tenant from "../models/tenant.model.js";
import { AppError } from "../utils/errors.js";
import catchAsync from "../utils/catchAsync.js";

export const register = catchAsync(async (req, res, next) => {
  const { email, password, tenantName } = req.body;
  
  const tenantId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const tenant = await Tenant.create({
    id: tenantId,
    name: tenantName || email,
    email,
    encryptionKeyId: process.env.ENCRYPTION_KEY_ID || "default"
  });
  
  const user = await User.create({
    id: userId,
    tenantId,
    email,
    passwordHash: hashedPassword,
    role: "admin",
    status: "active",
    permissions: { canEditSettings: true, canViewAudit: true, canManageUsers: true }
  });
  
  const token = jwt.sign({ id: userId, tenantId, email, role: "admin" }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "24h"
  });
  
  res.status(201).json({ status: "success", data: { token, user: { id: userId, email, role: "admin" } } });
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password, tenantId } = req.body;
  
  if (!email || !password || !tenantId) {
    return next(new AppError("Email, password, and tenantId required", 400));
  }
  
  const user = await User.findOne({ email, tenantId });
  if (!user) return next(new AppError("Invalid credentials", 401));
  
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return next(new AppError("Invalid credentials", 401));
  
  await User.updateOne({ id: user.id }, { lastLogin: new Date() });
  
  const token = jwt.sign({ id: user.id, tenantId, email, role: user.role }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "24h"
  });
  
  res.status(200).json({ status: "success", data: { token, user: { id: user.id, email, role: user.role } } });
});

export const refresh = catchAsync(async (req, res, next) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return next(new AppError("Refresh token required", 400));
  
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const newToken = jwt.sign({ id: decoded.id, tenantId: decoded.tenantId, email: decoded.email, role: decoded.role }, process.env.JWT_ACCESS_SECRET, {
      expiresIn: "24h"
    });
    res.status(200).json({ status: "success", data: { token: newToken } });
  } catch (error) {
    next(new AppError("Invalid refresh token", 401));
  }
});
