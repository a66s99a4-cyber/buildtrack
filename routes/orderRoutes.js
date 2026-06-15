const express = require("express")
const {
  createOrder,
  getOrders,
  getDriverOrders,
  updateOrder,
  deleteOrder
} = require("../controllers/orderController")

const protect = require("../middleware/auth")

const router = express.Router()

router.post("/", createOrder)
router.get("/", protect, getOrders)
router.get("/driver", protect, getDriverOrders)
router.put("/:id", protect, updateOrder)
router.delete("/:id", protect, deleteOrder)

module.exports = router
