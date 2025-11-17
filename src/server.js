import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import mongoose from 'mongoose'

import authRoutes from './routes/auth.routes.js'
import loanRoutes from './routes/loan.routes.js'
import userRoutes from './routes/user.routes.js'
import shopkeeperRoutes from './routes/shopkeeper.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import ticketRoutes from './routes/ticket.routes.js'

import { errorHandler, notFound } from './middleware/error.middleware.js'
import { ensureDefaultUsers } from './utils/ensureDefaultAdmin.js'
import { connectDB } from './utils/db.js'

const app = express()

// Basic config
const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/loan_management'
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000'

// Middlewares
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))

// Root route
app.get('/', async (req, res) => {
  await connectDB()
  res.json({ 
    message: 'Loan Management API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      users: '/api/users',
      shopkeepers: '/api/shopkeepers',
      loans: '/api/loans',
      notifications: '/api/notifications',
      tickets: '/api/tickets'
    }
  })
})

// Health check
app.get('/api/health', async (req, res) => {
  await connectDB()
  res.json({ status: 'ok', env: process.env.NODE_ENV || 'development' })
})

// Middleware to ensure DB connection for all API routes
app.use('/api/*', async (req, res, next) => {
  await connectDB()
  next()
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/loans', loanRoutes)
app.use('/api/users', userRoutes)
app.use('/api/shopkeepers', shopkeeperRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/tickets', ticketRoutes)

// 404 + error handler
app.use(notFound)
app.use(errorHandler)

// Connect DB and start server
mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('✅ MongoDB connected successfully!')
    console.log(`📊 Database: ${MONGO_URI.split('/').pop().split('?')[0]}`)
    console.log(`🌐 Server: http://localhost:${PORT}`)
    
    ensureDefaultUsers().catch((err) => {
      console.error('⚠️  Failed to ensure default users:', err.message)
    })
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log(`🔗 API Base URL: http://localhost:${PORT}/api`)
      console.log(`✨ Client origin: ${CLIENT_ORIGIN}`)
    })
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message)
    console.error('💡 Please check your MONGO_URI in .env file')
    console.error('📝 Current MONGO_URI:', MONGO_URI.replace(/:[^:@]+@/, ':****@'))
    process.exit(1)
  })

// Export for Vercel serverless
export default app
