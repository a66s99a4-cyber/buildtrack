const dns = require("dns")
dns.setServers(["8.8.8.8", "1.1.1.1"])


const express = require("express")
const cors = require("cors")
require("dotenv").config()
const connectDB = require("./config/db")

const app = express()

app.use(cors())
app.use(express.json())

connectDB()

app.get("/", (req, res) => {
  res.json({ message: "Golden Hanger API is running" })
})

app.use("/api/auth", require("./routes/authRoutes"))
app.use("/api/orders", require("./routes/orderRoutes"))
app.use("/api/services", require("./routes/serviceRoutes"))
app.use("/api/stats", require("./routes/statsRoutes"))

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
