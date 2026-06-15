const mongoose = require("mongoose")

const orderSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    area: { type: String, required: true },
    address: { type: String, default: "" },
    locationLink: { type: String, required: true },

    serviceType: {
      type: String,
      enum: ["carpet", "laundry", "shoes", "special"],
      required: true
    },

    packageName: { type: String, default: "" },
    quantity: { type: Number, default: 1 },
    squareMeters: { type: Number, default: 0 },

    pickupDate: { type: String, required: true },
    deliveryDate: { type: String, required: true },

    notes: { type: String, default: "" },
    price: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["new", "confirmed", "picked", "washing", "delivered", "cancelled"],
      default: "new"
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending"
    },

    source: { type: String, enum: ["website", "external"], default: "website" }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Order", orderSchema)
