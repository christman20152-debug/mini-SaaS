import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  tenantId: { type: String, required: true, index: true },
  applicationName: { type: String, default: "My SaaS App" },
  description: String,
  config: mongoose.Schema.Types.Mixed,
  features: {
    enableFeature1: { type: Boolean, default: true },
    enableFeature2: { type: Boolean, default: false },
    enableFeature3: { type: Boolean, default: false }
  },
  billing: {
    monthlyQuota: { type: Number, default: 1000 },
    currentUsage: { type: Number, default: 0 },
    stripeCustomerId: String
  },
  createdAt: { type: Date, default: Date.now, index: true },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Critical: always query by tenantId + id for isolation
settingsSchema.index({ tenantId: 1, id: 1 });

export default mongoose.model("Settings", settingsSchema);
