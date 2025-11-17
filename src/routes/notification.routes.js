import express from 'express'
import Notification from '../models/Notification.js'
import { protect, authorize } from '../middleware/auth.middleware.js'

const router = express.Router()

// Get notifications for current user or role
router.get('/', protect, async (req, res, next) => {
  try {
    const { roleOnly } = req.query
    const query = {}
    if (roleOnly === 'true') {
      query.targetRole = req.user.role
    } else {
      query.$or = [{ userId: req.user.id }, { targetRole: req.user.role }, { targetRole: null }]
    }
    const notifications = await Notification.find(query).sort({ createdAt: -1 })
    res.json(notifications)
  } catch (err) {
    next(err)
  }
})

// Create notification (admin only)
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const notification = await Notification.create(req.body)
    res.status(201).json(notification)
  } catch (err) {
    next(err)
  }
})

// Mark notification as read
router.patch('/:id/read', protect, async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    )
    res.json(notification)
  } catch (err) {
    next(err)
  }
})

export default router


