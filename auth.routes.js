import mongoose from "mongoose";

const tenantSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  subscriptionTier: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },
  status: { type: String, enum: ["active", "suspended", "archived"], default: "active" },
  encryptionKeyId: { type: String, required: true },
  dataIsolation: {
    allowedIPs: [String],
    restrictedRegions: [String]
  },
  rbac: {
    admins: [String],
    managers: [String],
    viewers: [String]
  },
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Index for multi-tenant queries (critical for data isolation)
tenantSchema.index({ id: 1, status: 1 });

export default mongoose.model("Tenant", tenantSchema);
