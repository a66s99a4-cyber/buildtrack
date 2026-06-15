const jwt = require("jsonwebtoken")

const login = async (req, res) => {
  console.log("REQ BODY:", req.body)

  res.json({
    token: "123456",
    user: {
      phone: "66937709",
      role: "admin",
      workshopName: "BuildTrack Demo"
    }
  })
}

module.exports = { login }
