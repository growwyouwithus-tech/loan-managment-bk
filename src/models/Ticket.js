import mongoose from 'mongoose'

const ticketSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    customer: String,
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'closed'],
      default: 'open',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    assignedTo: String,
  },
  { timestamps: true }
)

const Ticket = mongoose.model('Ticket', ticketSchema)

export default Ticket


