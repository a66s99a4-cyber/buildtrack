const mongoose = require("mongoose")

const workshopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    ownerName: { type: String, required: true },
    phone: { type: String, required: true },
    logo: String,
    address: String,
    subscriptionPlan: { type: String, enum: ["trial", "basic", "pro"], default: "trial" },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Workshop", workshopSchema)
