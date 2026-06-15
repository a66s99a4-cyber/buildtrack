module.exports = function generateOrderNo() {
  const now = Date.now().toString().slice(-6)
  const random = Math.floor(100 + Math.random() * 900)
  return `BT-${now}${random}`
}
