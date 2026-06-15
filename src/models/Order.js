const mongoose = require("mongoose")

const statusItemSchema = new mongoose.Schema(
  {
    status: String,
    note: String,
    photos: [String],
    sentToWhatsApp: { type: Boolean, default: false },
    createdBy: { type: String, default: "demo-user" }
  },
  { timestamps: true }
)

const orderSchema = new mongoose.Schema(
  {
    workshop: { type: String, default: "demo-workshop" },
    createdBy: { type: String, default: "demo-user" },

    orderNo: { type: String, required: true, unique: true },

    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerAddress: String,

    projectType: { type: String, required: true },

    totalPrice: { type: Number, required: true },
    deposit: { type: Number, default: 0 },
    remaining: { type: Number, default: 0 },

    deliveryDate: { type: String, required: true },

    designFiles: [String],

    measurements: {
      width: Number,
      height: Number,
      depth: Number,
      notes: String
    },

    colors: [
      {
        name: String,
        code: String,
        image: String,
        notes: String
      }
    ],

    materials: {
      woodType: String,
      woodThickness: String,
      marbleType: String,
      handleType: String,
      lightingType: String,
      accessories: String
    },

    notes: String,

    approval: {
      status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
      },
      approvedAt: Date,
      customerNote: String,
      approvalToken: String
    },

    currentStatus: { type: String, default: "بانتظار الموافقة" },

    timeline: [statusItemSchema]
  },
  { timestamps: true }
)

module.exports = mongoose.model("Order", orderSchema)
