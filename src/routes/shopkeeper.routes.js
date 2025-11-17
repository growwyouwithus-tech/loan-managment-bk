import express from 'express'
import Shopkeeper from '../models/Shopkeeper.js'
import { protect, authorize } from '../middleware/auth.middleware.js'

const router = express.Router()

// List shopkeepers
router.get('/', protect, authorize('admin', 'credit_manager'), async (req, res, next) => {
  try {
    const shops = await Shopkeeper.find().sort({ createdAt: -1 })
    res.json(shops)
  } catch (err) {
    next(err)
  }
})

// Create shopkeeper
router.post('/', protect, authorize('admin', 'credit_manager'), async (req, res, next) => {
  try {
    const shop = await Shopkeeper.create(req.body)
    res.status(201).json(shop)
  } catch (err) {
    next(err)
  }
})

// Update shopkeeper
router.patch('/:id', protect, authorize('admin', 'credit_manager'), async (req, res, next) => {
  try {
    const shop = await Shopkeeper.findById(req.params.id)
    if (!shop) return res.status(404).json({ message: 'Shopkeeper not found' })

    Object.keys(req.body).forEach(key => {
      shop[key] = req.body[key]
    })

    shop.updatedAt = new Date().toISOString()
    await shop.save()
    res.json(shop)
  } catch (err) {
    next(err)
  }
})

// Delete shopkeeper
router.delete('/:id', protect, authorize('admin', 'credit_manager'), async (req, res, next) => {
  try {
    const shop = await Shopkeeper.findById(req.params.id)
    if (!shop) return res.status(404).json({ message: 'Shopkeeper not found' })

    await shop.deleteOne()
    res.json({ message: 'Shopkeeper deleted successfully' })
  } catch (err) {
    next(err)
  }
})

export default router


