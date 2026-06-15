const jwt = require("jsonwebtoken")
const User = require("../models/User")
const Workshop = require("../models/Workshop")

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || ""
    const token = header.startsWith("Bearer ") ? header.slice(7) : null

    if (!token) {
      return res.status(401).json({ message: "No token provided" })
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "buildtrack_secret_123"
    )

    const user = await User.findById(decoded.userId)
    if (!user) return res.status(401).json({ message: "User not found" })

    const workshop = await Workshop.findById(user.workshop)
    if (!workshop) return res.status(401).json({ message: "Workshop not found" })

    if (!workshop.isActive) {
      return res.status(403).json({ message: "Subscription suspended. Please contact BuildTrack." })
    }

    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      workshop: workshop._id,
      workshopName: workshop.name,
      workshopPhone: workshop.phone
    }

    next()
  } catch (error) {
    res.status(401).json({ message: "Invalid token" })
  }
}

module.exports = auth
