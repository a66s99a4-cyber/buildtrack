const router = require('express').Router()
const auth = require('../middleware/auth')
const Workshop = require('../models/Workshop')

router.get('/me', auth, async (req, res) => {
  const workshop = await Workshop.findById(req.user.workshop)
  res.json(workshop)
})

router.patch('/me', auth, async (req, res) => {
  const workshop = await Workshop.findByIdAndUpdate(req.user.workshop, req.body, { new: true })
  res.json(workshop)
})

module.exports = router
