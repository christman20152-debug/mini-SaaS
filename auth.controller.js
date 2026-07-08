import User from "../models/user.model.js";
import { AppError } from "../utils/errors.js";
import catchAsync from "../utils/catchAsync.js";

export const getUserRoles = catchAsync(async (req, res, next) => {
  const { tenantId, user } = req;
  
  if (user.role !== "admin") {
    return next(new AppError("Only admins can view roles", 403));
  }
  
  const users = await User.find({ tenantId }).select("id email role permissions");
  res.status(200).json({ status: "success", data: users });
});

export const updateUserRole = catchAsync(async (req, res, next) => {
  const { tenantId, user } = req;
  const { userId, role } = req.body;
  
  if (user.role !== "admin") {
    return next(new AppError("Only admins can modify roles", 403));
  }
  
  const updated = await User.findOneAndUpdate(
    { id: userId, tenantId },
    { role, updatedAt: new Date() },
    { new: true }
  );
  
  if (!updated) return next(new AppError("User not found", 404));
  
  res.status(200).json({ status: "success", data: updated });
});
