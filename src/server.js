const dns = require("dns")
dns.setServers(["8.8.8.8", "1.1.1.1"])

require("dotenv").config()
const express = require("express")
const cors = require("cors")
const morgan = require("morgan")
const multer = require("multer")
const cloudinary = require("cloudinary").v2
const connectDB = require("./config/db")

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

const app = express()

app.use(cors())
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ extended: true, limit: "50mb" }))
app.use(morgan("dev"))

const upload = multer({ storage: multer.memoryStorage() })

app.get("/", (req, res) => res.json({ message: "BuildTrack API is running" }))

app.post("/api/upload", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" })
    }

    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`

    const result = await cloudinary.uploader.upload(base64Image, {
      folder: "buildtrack"
    })

    res.json({
      url: result.secure_url,
      public_id: result.public_id
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.use("/api/auth", require("./routes/authRoutes"))
app.use("/api/orders", require("./routes/orderRoutes"))
app.use("/api/workshops", require("./routes/workshopRoutes"))
app.use("/admin", require("./routes/adminRoutes"))

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BuildTrack API running on port ${PORT}`)
  })
})
