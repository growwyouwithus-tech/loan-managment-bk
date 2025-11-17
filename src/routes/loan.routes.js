import express from 'express'
import Loan from '../models/Loan.js'
import { protect, authorize } from '../middleware/auth.middleware.js'

const router = express.Router()

// Create new loan application (shopkeeper ApplyLoan step)
router.post('/', protect, authorize('shopkeeper'), async (req, res, next) => {
  try {
    const payload = req.body

    const loanId = payload.loanId || `LN${Date.now().toString().slice(-6)}`

    const loan = await Loan.create({
      ...payload,
      loanId,
      status: 'Pending',
      kycStatus: 'pending',
      appliedDate: new Date().toISOString().split('T')[0],
      emisPaid: 0,
      emisRemaining: payload.tenure || 0,
      submittedBy: 'shopkeeper',
      createdByUserId: req.user.id,
    })

    res.status(201).json(loan)
  } catch (err) {
    next(err)
  }
})

// Get loans with optional status filter
router.get('/', protect, async (req, res, next) => {
  try {
    const { status } = req.query
    const query = {}
    if (status) query.status = status
    const loans = await Loan.find(query).sort({ createdAt: -1 })
    res.json(loans)
  } catch (err) {
    next(err)
  }
})

// Get single loan by id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id)
    if (!loan) return res.status(404).json({ message: 'Loan not found' })
    res.json(loan)
  } catch (err) {
    next(err)
  }
})

// Update loan status (verify/approve/reject etc.)
router.patch('/:id/status', protect, authorize('admin', 'credit_manager', 'verifier'), async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body
    const loan = await Loan.findById(req.params.id)
    if (!loan) return res.status(404).json({ message: 'Loan not found' })

    loan.status = status || loan.status
    if (status === 'Verified') {
      loan.verifiedDate = new Date().toISOString().split('T')[0]
    }
    if (status === 'Approved') {
      loan.approvedDate = new Date().toISOString().split('T')[0]
    }
    if (status === 'Rejected') {
      loan.rejectedDate = new Date().toISOString().split('T')[0]
      loan.rejectionReason = rejectionReason || loan.rejectionReason
    }

    await loan.save()
    res.json(loan)
  } catch (err) {
    next(err)
  }
})

// Collect payment for a loan (collections officer / shopkeeper)
router.post('/:id/payments', protect, authorize('collections', 'shopkeeper', 'admin'), async (req, res, next) => {
  try {
    const { amount, paymentMode, paymentDate, transactionId, emiNumber } = req.body
    const loan = await Loan.findById(req.params.id)
    if (!loan) return res.status(404).json({ message: 'Loan not found' })

    const paymentRecord = {
      amount,
      paymentMode,
      paymentDate,
      transactionId,
      collectedBy: req.user.role,
      createdAt: new Date().toISOString(),
      emiNumber,
    }

    loan.payments.push(paymentRecord)
    loan.emisPaid = (loan.emisPaid || 0) + 1
    loan.emisRemaining = Math.max((loan.emisRemaining || loan.tenure) - 1, 0)
    loan.status = loan.emisRemaining === 0 ? 'Paid' : 'Active'
    loan.updatedAt = new Date().toISOString()

    await loan.save()
    res.status(201).json(paymentRecord)
  } catch (err) {
    next(err)
  }
})

// Apply penalty for overdue EMI
router.post('/:id/penalties', protect, authorize('admin', 'collections'), async (req, res, next) => {
  try {
    const { amount = 500, reason = 'EMI Overdue' } = req.body
    const loan = await Loan.findById(req.params.id)
    if (!loan) return res.status(404).json({ message: 'Loan not found' })

    const penalty = {
      amount,
      reason,
      appliedDate: new Date().toISOString().split('T')[0],
      appliedAt: new Date().toISOString(),
    }

    loan.penalties.push(penalty)
    loan.totalPenalty = (loan.totalPenalty || 0) + amount
    if (loan.status === 'Active') loan.status = 'Overdue'

    await loan.save()
    res.status(201).json(penalty)
  } catch (err) {
    next(err)
  }
})

// Update next due date
router.patch('/:id/due-date', protect, authorize('admin', 'collections'), async (req, res, next) => {
  try {
    const { nextDueDate } = req.body
    if (!nextDueDate) {
      return res.status(400).json({ message: 'nextDueDate is required' })
    }

    const loan = await Loan.findByIdAndUpdate(
      req.params.id,
      { nextDueDate, updatedAt: new Date().toISOString() },
      { new: true }
    )
    if (!loan) return res.status(404).json({ message: 'Loan not found' })
    res.json(loan)
  } catch (err) {
    next(err)
  }
})

// Update customer KYC status tied to loan
router.patch('/:id/kyc', protect, authorize('admin', 'verifier'), async (req, res, next) => {
  try {
    const { kycStatus, verifiedBy } = req.body
    if (!kycStatus) {
      return res.status(400).json({ message: 'kycStatus is required' })
    }

    const loan = await Loan.findById(req.params.id)
    if (!loan) return res.status(404).json({ message: 'Loan not found' })

    loan.kycStatus = kycStatus
    loan.kycVerifiedBy = verifiedBy || req.user.id
    loan.kycVerifiedDate = kycStatus === 'verified' ? new Date().toISOString().split('T')[0] : null
    loan.updatedAt = new Date().toISOString()

    await loan.save()
    res.json(loan)
  } catch (err) {
    next(err)
  }
})

// Delete loan
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id)
    if (!loan) return res.status(404).json({ message: 'Loan not found' })

    await loan.deleteOne()
    res.json({ message: 'Loan deleted' })
  } catch (err) {
    next(err)
  }
})

export default router


