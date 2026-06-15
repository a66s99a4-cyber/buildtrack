const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const User = require("../models/User")
const Workshop = require("../models/Workshop")

const createToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      workshop: user.workshop,
      role: user.role
    },
    process.env.JWT_SECRET || "buildtrack_secret_123",
    { expiresIn: "7d" }
  )
}

const register = async (req, res) => {
  try {
    const { workshopName, ownerName, phone, email, password, subscriptionPlan } = req.body

    const exists = await User.findOne({ email })
    if (exists) return res.status(400).json({ message: "Email already exists" })

    const workshop = await Workshop.create({
      name: workshopName,
      ownerName,
      phone,
      subscriptionPlan: subscriptionPlan || "trial",
      isActive: true
    })

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      workshop: workshop._id,
      name: ownerName,
      email,
      phone,
      password: hashedPassword,
      role: "owner"
    })

    res.status(201).json({
      message: "Workshop account created",
      user,
      workshop
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email }).populate("workshop")
    if (!user) return res.status(401).json({ message: "Invalid email or password" })

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" })

    if (!user.workshop || !user.workshop.isActive) {
      return res.status(403).json({ message: "Subscription suspended. Please contact BuildTrack." })
    }

    const token = createToken(user)

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        workshop: user.workshop._id,
        workshopName: user.workshop.name,
        workshopPhone: user.workshop.phone,
        subscriptionPlan: user.workshop.subscriptionPlan,
        isActive: user.workshop.isActive
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { register, login }
