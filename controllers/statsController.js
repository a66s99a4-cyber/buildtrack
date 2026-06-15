const Visit = require("../models/Visit")
const Order = require("../models/Order")

const trackVisit = async (req, res) => {
  try {
    let visit = await Visit.findOne()
    if (!visit) visit = await Visit.create({ count: 0 })

    visit.count += 1
    await visit.save()

    res.json({ count: visit.count })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const getStats = async (req, res) => {
  try {
    const visit = await Visit.findOne()
    const totalOrders = await Order.countDocuments()
    const newOrders = await Order.countDocuments({ status: "new" })
    const paidOrders = await Order.find({ paymentStatus: "paid" })

    const revenue = paidOrders.reduce((sum, order) => sum + Number(order.price || 0), 0)

    res.json({
      visitors: visit?.count || 0,
      totalOrders,
      newOrders,
      revenue
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { trackVisit, getStats }
