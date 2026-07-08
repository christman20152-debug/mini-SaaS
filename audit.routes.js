import mongoose from "mongoose";

const auditSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  tenantId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  action: { type: String, required: true },
  resourceType: String,
  resourceId: String,
  changes: {
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed
  },
  sourceIP: String,
  userAgent: String,
  status: { type: String, enum: ["success", "failure"], default: "success" },
  errorMessage: String,
  createdAt: { type: Date, default: Date.now, immutable: true, index: true }
});

// Immutable (cannot delete or modify after creation)
auditSchema.index({ tenantId: 1, createdAt: -1 });
auditSchema.index({ tenantId: 1, userId: 1, createdAt: -1 });
auditSchema.index({ tenantId: 1, action: 1, createdAt: -1 });

// Prevent modifications
auditSchema.pre("findOneAndUpdate", function() {
  throw new Error("[Audit] Records are immutable and cannot be modified");
});

auditSchema.pre("updateOne", function() {
  throw new Error("[Audit] Records are immutable and cannot be modified");
});

export default mongoose.model("Audit", auditSchema);
