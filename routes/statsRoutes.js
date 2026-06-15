const express = require("express")
const { trackVisit, getStats } = require("../controllers/statsController")
const protect = require("../middleware/auth")

const router = express.Router()

router.post("/visit", trackVisit)
router.get("/", protect, getStats)

module.exports = router
