import Settings from "../models/settings.model.js";
import crypto from "crypto";
import { AppError } from "../utils/errors.js";
import catchAsync from "../utils/catchAsync.js";

export const getSettings = catchAsync(async (req, res, next) => {
  const { tenantId, user } = req;
  
  let settings = await Settings.findOne({ tenantId });
  
  if (!settings) {
    settings = await Settings.create({
      id: crypto.randomUUID(),
      tenantId,
      applicationName: "My SaaS App",
      config: {}
    });
  }
  
  res.status(200).json({ status: "success", data: settings });
});

export const updateSettings = catchAsync(async (req, res, next) => {
  const { tenantId, user } = req;
  
  if (user.role !== "admin" && !user.permissions?.canEditSettings) {
    return next(new AppError("Insufficient permissions to edit settings", 403));
  }
  
  const settings = await Settings.findOneAndUpdate(
    { tenantId },
    { $set: { ...req.body, updatedAt: new Date() } },
    { new: true, runValidators: true }
  );
  
  if (!settings) return next(new AppError("Settings not found", 404));
  
  res.status(200).json({ status: "success", data: settings });
});
