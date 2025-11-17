import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema(
  {
    amount: Number,
    paymentMode: String,
    paymentDate: String,
    collectedBy: String,
    paymentProof: String,
    transactionId: String,
    emiNumber: Number,
  },
  { _id: false }
)

const penaltySchema = new mongoose.Schema(
  {
    amount: Number,
    reason: String,
    appliedDate: String,
    appliedAt: String,
  },
  { _id: false }
)

const loanSchema = new mongoose.Schema(
  {
    loanId: { type: String, required: true, unique: true },

    // Client
    clientName: String,
    clientFatherOrSpouseName: String,
    clientDob: String,
    clientGender: String,
    clientMobile: String,
    clientEmail: String,
    clientAlternateMobile: String,
    clientAddress: {
      houseNo: String,
      galiNo: String,
      colony: String,
      area: String,
      city: String,
      pincode: String,
      state: String,
    },
    clientAadharNumber: String,
    clientPanNumber: String,

    // Product
    productCategory: String,
    productName: String,
    productCompany: String,
    price: Number,
    serialNumber: String,
    tenure: Number,

    // Financial
    downPayment: Number,
    loanAmount: Number,
    emiAmount: Number,
    interestRate: Number,
    fileCharge: Number,

    // Bank
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    paymentMode: String,

    // Status & workflow
    status: {
      type: String,
      enum: ['Pending', 'Verified', 'Approved', 'Active', 'Overdue', 'Paid', 'Rejected'],
      default: 'Pending',
    },
    kycStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    appliedDate: String,
    verifiedDate: String,
    approvedDate: String,
    rejectedDate: String,
    rejectionReason: String,
    nextDueDate: String,
    emisPaid: { type: Number, default: 0 },
    emisRemaining: { type: Number, default: 0 },
    penalties: [penaltySchema],
    totalPenalty: { type: Number, default: 0 },

    payments: [paymentSchema],

    submittedBy: { type: String, default: 'shopkeeper' },
    createdByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

const Loan = mongoose.model('Loan', loanSchema)

export default Loan


