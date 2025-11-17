import mongoose from 'mongoose'

const shopkeeperSchema = new mongoose.Schema(
  {
    shopkeeperId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    owner: String,
    email: { type: String, lowercase: true },
    phone: String,
    gstNumber: String,
    ownerPhoto: String,
    shopImage: String,
    kycStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    verifiedBy: String,
    verifiedDate: String,
    rejectedDate: String,
    totalLoans: { type: Number, default: 0 },
    activeLoans: { type: Number, default: 0 },
    creditLimit: { type: Number, default: 0 },
    availableCredit: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    registrationDate: String,
  },
  { timestamps: true }
)

// Auto-generate shopkeeperId before saving (4-digit format)
shopkeeperSchema.pre('save', async function(next) {
  if (!this.shopkeeperId) {
    // Generate a 4-digit random number
    let isUnique = false
    let shopkeeperId
    
    while (!isUnique) {
      const randomNum = Math.floor(1000 + Math.random() * 9000)
      shopkeeperId = `SK${randomNum}`
      
      // Check if this ID already exists
      const existingShopkeeper = await mongoose.model('Shopkeeper').findOne({ shopkeeperId })
      if (!existingShopkeeper) {
        isUnique = true
      }
    }
    
    this.shopkeeperId = shopkeeperId
  }
  if (!this.registrationDate) {
    this.registrationDate = new Date().toISOString().split('T')[0]
  }
  next()
})

const Shopkeeper = mongoose.model('Shopkeeper', shopkeeperSchema)

export default Shopkeeper


