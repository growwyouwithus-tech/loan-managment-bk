import express from 'express'
import User from '../models/User.js'
import { protect, authorize } from '../middleware/auth.middleware.js'

const router = express.Router()

// Get all users (admin only)
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    res.json(users)
  } catch (err) {
    next(err)
  }
})

// Create user
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { name, email, password, role, status } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'User already exists with this email' })

    const user = await User.create({ name, email, password, role, status })
    res.status(201).json({
      id: user._id,
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    })
  } catch (err) {
    next(err)
  }
})

// Update user
router.patch('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { name, email, role, status, password } = req.body
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existing = await User.findOne({ email })
      if (existing) return res.status(400).json({ message: 'Email already in use' })
    }

    if (name) user.name = name
    if (email) user.email = email
    if (role) user.role = role
    if (status) user.status = status
    if (password) user.password = password

    await user.save()
    res.json({
      id: user._id,
      userId: user.userId,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    })
  } catch (err) {
    next(err)
  }
})

// Delete user
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    await user.deleteOne()
    res.json({ message: 'User deleted successfully' })
  } catch (err) {
    next(err)
  }
})

export default router


