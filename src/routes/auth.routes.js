import express from 'express'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { generateTokens } from '../utils/token.js'

const router = express.Router()

// Seed default users (admin + shopkeeper) for first-time use
router.post('/seed', async (req, res, next) => {
  try {
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'prefixee@lms.com'
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'prefixee'
    const shopkeeperEmail = process.env.DEFAULT_SHOPKEEPER_EMAIL || 'shopkeeper@lms.com'
    const shopkeeperPassword = process.env.DEFAULT_SHOPKEEPER_PASSWORD || 'shop123'

    const admin = await User.findOne({ email: adminEmail })
    if (!admin) {
      await User.create({
        name: 'Prefixee Admin',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      })
    }

    const shopkeeper = await User.findOne({ email: shopkeeperEmail })
    if (!shopkeeper) {
      await User.create({
        name: 'Shopkeeper User',
        email: shopkeeperEmail,
        password: shopkeeperPassword,
        role: 'shopkeeper',
      })
    }

    res.json({
      message: 'Seed complete',
      adminEmail,
      adminPassword: process.env.NODE_ENV === 'production' ? undefined : adminPassword,
    })
  } catch (err) {
    next(err)
  }
})

// POST /auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    user.lastLoginAt = new Date()
    await user.save()

    const { accessToken, refreshToken } = generateTokens(user)

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      accessToken,
      refreshToken,
    })
  } catch (err) {
    next(err)
  }
})

// POST /auth/refresh
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required' })
    }

    let decoded
    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'changeme-refresh')
    } catch {
      return res.status(401).json({ message: 'Invalid refresh token' })
    }

    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' })
    }

    const tokens = generateTokens(user)
    res.json({ accessToken: tokens.accessToken })
  } catch (err) {
    next(err)
  }
})

export default router


