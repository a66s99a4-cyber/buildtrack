const mongoose = require("mongoose")

const serviceSchema = new mongoose.Schema(
  {
    titleAr: { type: String, required: true },
    titleEn: { type: String, required: true },
    descriptionAr: { type: String, default: "" },
    descriptionEn: { type: String, default: "" },
    type: {
      type: String,
      enum: ["carpet", "laundry", "shoes", "special"],
      required: true
    },
    priceTextAr: { type: String, default: "" },
    priceTextEn: { type: String, default: "" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Service", serviceSchema)
