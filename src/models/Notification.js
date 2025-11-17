import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    title: String,
    message: String,
    type: {
      type: String,
      enum: ['success', 'warning', 'info', 'error', 'new_loan_application'],
      default: 'info',
    },
    read: { type: Boolean, default: false },
    severity: String,
    targetRole: String,
    loanId: String,
    clientName: String,
    loanAmount: Number,
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

const Notification = mongoose.model('Notification', notificationSchema)

export default Notification


