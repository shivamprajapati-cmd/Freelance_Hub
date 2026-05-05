const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Contract = require('../models/Contract');
const Job = require('../models/Job');
const FreelancerProfile = require('../models/FreelancerProfile');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Process mock payment and forward to freelancer details
// @route   POST /api/payments
// @access  Private (Client only)
router.post('/', protect, authorize('client'), async (req, res) => {
    const { contractId, amount, paymentMethod, billingDetails } = req.body;

    try {
        const contract = await Contract.findById(contractId).populate('job');
        if (!contract) return res.status(404).json({ message: 'Contract not found' });

        if (contract.paymentStatus === 'paid') {
            return res.status(400).json({ message: 'Contract already paid' });
        }

        // Get Freelancer's Payout Details for system snapshot
        const freelancerProfile = await FreelancerProfile.findOne({ user: contract.freelancer });
        const payoutDetails = freelancerProfile?.paymentDetails || {};

        const platformFee = 0; // Removed platform fee
        const netAmount = amount;

        // Create a mock payment record with encapsulated payout instructions
        const payment = await Payment.create({
            contract: contractId,
            client: req.user._id,
            freelancer: contract.freelancer,
            amount: Number(amount),
            platformFee,
            netAmount,
            transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
            status: 'completed',
            payoutStatus: 'completed', // In a real system, this would be 'processing' until gateway confirms
            payoutDetails: {
                bankName: payoutDetails.bankName || 'Not Set',
                accountNumber: payoutDetails.accountNumber || 'Not Set',
                ifscCode: payoutDetails.ifscCode || 'Not Set',
                upiId: payoutDetails.upiId || 'Not Set'
            },
            paymentMethod: paymentMethod || 'Other',
            billingDetails: billingDetails || { email: req.user.email, name: req.user.name }
        });

        // Update contract status
        contract.paymentStatus = 'paid';
        contract.status = 'completed';
        await contract.save();

        // Update job status
        if (contract.job) {
            const job = await Job.findById(contract.job._id);
            if (job) {
                job.status = 'completed';
                await job.save();
            }
        }

        res.status(201).json(payment);
    } catch (error) {
        console.error('Payment Error:', error);
        res.status(400).json({ message: error.message });
    }
});

// @desc    Get payment history for user
// @route   GET /api/payments/my-payments
// @access  Private
router.get('/my-payments', protect, async (req, res) => {
    try {
        const payments = req.user.role === 'client'
            ? await Payment.find({ client: req.user._id })
                .populate('freelancer', 'name')
                .populate({ path: 'contract', populate: { path: 'job' } })
            : await Payment.find({ freelancer: req.user._id })
                .populate('client', 'name')
                .populate({ path: 'contract', populate: { path: 'job' } });

        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
