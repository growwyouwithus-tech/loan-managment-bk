import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    userId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'credit_manager', 'collections', 'support', 'verifier', 'shopkeeper'],
      default: 'shopkeeper',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
)

userSchema.pre('save', async function (next) {
  // Generate userId if not exists (4-digit format)
  if (!this.userId) {
    let isUnique = false
    let userId
    
    while (!isUnique) {
      const randomNum = Math.floor(1000 + Math.random() * 9000)
      userId = `U${randomNum}`
      
      // Check if this ID already exists
      const existingUser = await mongoose.model('User').findOne({ userId })
      if (!existingUser) {
        isUnique = true
      }
    }
    
    this.userId = userId
  }
  
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password)
}

const User = mongoose.model('User', userSchema)

export default User


