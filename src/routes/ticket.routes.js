import express from 'express'
import Ticket from '../models/Ticket.js'
import { protect, authorize } from '../middleware/auth.middleware.js'

const router = express.Router()

// List tickets
router.get('/', protect, authorize('admin', 'support'), async (req, res, next) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 })
    res.json(tickets)
  } catch (err) {
    next(err)
  }
})

// Create ticket
router.post('/', protect, async (req, res, next) => {
  try {
    const ticket = await Ticket.create(req.body)
    res.status(201).json(ticket)
  } catch (err) {
    next(err)
  }
})

// Update ticket
router.patch('/:id', protect, authorize('admin', 'support'), async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })

    Object.keys(req.body).forEach(key => {
      ticket[key] = req.body[key]
    })

    ticket.updatedAt = new Date().toISOString()
    await ticket.save()
    res.json(ticket)
  } catch (err) {
    next(err)
  }
})

// Delete ticket
router.delete('/:id', protect, authorize('admin', 'support'), async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' })

    await ticket.deleteOne()
    res.json({ message: 'Ticket deleted successfully' })
  } catch (err) {
    next(err)
  }
})

export default router


