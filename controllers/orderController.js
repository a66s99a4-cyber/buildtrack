const Order = require("../models/Order")

const createOrder = async (req, res) => {
  try {
    const today = new Date()
    const delivery = new Date()

    delivery.setDate(today.getDate() + 2)

    const order = await Order.create({
      ...req.body,
      pickupDate: today.toISOString().split("T")[0],
      deliveryDate: delivery.toISOString().split("T")[0]
    })

    res.status(201).json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}


const getOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })

    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const getDriverOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      status: {
        $in: ["new", "confirmed", "picked", "washing"]
      }
    })
      .select(
        "customerName phone area address locationLink squareMeters serviceType status pickupDate deliveryDate"
      )
      .sort({ createdAt: -1 })

    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const updateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true
      }
    )

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      })
    }

    res.json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id)

    if (!order) {
      return res.status(404).json({
        message: "Order not found"
      })
    }

    res.json({
      message: "Order deleted"
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = {
  createOrder,
  getOrders,
  getDriverOrders,
  updateOrder,
  deleteOrder
}
