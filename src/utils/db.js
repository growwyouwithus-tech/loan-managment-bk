import mongoose from 'mongoose'

let isConnected = false

export const connectDB = async () => {
  if (isConnected) {
    console.log('Using existing MongoDB connection')
    return
  }

  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/loan_management'
    
    const db = await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })

    isConnected = db.connections[0].readyState === 1
    console.log('✅ MongoDB connected successfully!')
    console.log(`📊 Database: ${MONGO_URI.split('/').pop().split('?')[0]}`)
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message)
    throw error
  }
}

export default connectDB
