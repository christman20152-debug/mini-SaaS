import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  tenantId: { type: String, required: true, index: true },
  email: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "manager", "viewer"], default: "viewer" },
  status: { type: String, enum: ["active", "inactive", "pending"], default: "pending" },
  permissions: {
    canEditSettings: { type: Boolean, default: false },
    canViewAudit: { type: Boolean, default: false },
    canManageUsers: { type: Boolean, default: false },
    canAccessAPI: { type: Boolean, default: true }
  },
  apiKeys: [{ key: String, createdAt: Date, lastUsed: Date }],
  lastLogin: Date,
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Compound index for tenant + user queries
userSchema.index({ tenantId: 1, email: 1 });
userSchema.index({ tenantId: 1, role: 1 });

export default mongoose.model("User", userSchema);
