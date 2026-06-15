const router = require("express").Router()
const auth = require("../middleware/auth")
const c = require("../controllers/orderController")

router.get("/approve/:token", c.approvalPage)
router.post("/approve/:token", c.approveOrder)

router.get("/public/approval/:token", c.publicApproval)
router.post("/public/approval/:token/approve", c.approveOrder)

router.get("/stats", auth, c.stats)
router.post("/", auth, c.createOrder)
router.get("/", auth, c.getOrders)
router.get("/:id", auth, c.getOrder)
router.get("/:id/approval-link", auth, c.getApprovalLink)
router.patch("/:id/status", auth, c.updateStatus)
router.delete("/:id", auth, c.deleteOrder)

module.exports = router
