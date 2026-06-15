const mongoose = require("mongoose")

const userSchema = new mongoose.Schema(
  {
    workshop: { type: mongoose.Schema.Types.ObjectId, ref: "Workshop", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["owner", "staff"], default: "owner" }
  },
  { timestamps: true }
)

module.exports = mongoose.model("User", userSchema)
