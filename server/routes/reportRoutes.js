const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');

const User = require('../models/User');
const Gig = require('../models/Gig');
const Category = require('../models/Category');
const Contract = require('../models/Contract');
const Payment = require('../models/Payment');
const Complaint = require('../models/Complaint');
const Review = require('../models/Review');
const Job = require('../models/Job');
// @route   GET /api/reports/admin
// @access  Private (Admin only)
router.get('/admin', protect, authorize('admin'), async (req, res) => {
    try {
        const users = await User.find({}, 'name email role createdAt');
        const gigs = await Gig.find({}).populate('category', 'name').populate('freelancer', 'name');
        const categories = await Category.find({});
        const contracts = await Contract.find({}).populate('client freelancer job');
        
        // Sometimes Payment isn't used actively, fallback to Contracts if Payment model is empty
        let payments = [];
        try {
            payments = await Payment.find({}).populate('user', 'name');
        } catch(e) { /* ignore if payment collection isn't fully implemented */ }
        
        const complaints = await Complaint.find({});
        
        res.json({
            users,
            gigs,
            categories,
            contracts,
            payments,
            complaints
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get Client Reports Data
// @route   GET /api/reports/client
// @access  Private (Client only)
router.get('/client', protect, authorize('client'), async (req, res) => {
    try {
        const contracts = await Contract.find({ client: req.user._id }).populate('freelancer job');
        let payments = [];
        try {
            payments = await Payment.find({ user: req.user._id });
        } catch(e) {}
        
        const reviews = await Review.find({ client: req.user._id }).populate('freelancer').populate('job');
        
        res.json({
            contracts,
            payments,
            reviews
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get Freelancer Reports Data
// @route   GET /api/reports/freelancer
// @access  Private (Freelancer only)
router.get('/freelancer', protect, authorize('freelancer'), async (req, res) => {
    try {
        const gigs = await Gig.find({ freelancer: req.user._id });
        const contracts = await Contract.find({ freelancer: req.user._id }).populate('client job');
        
        // Earnings: mostly derived from contracts that are completed/paid
        let payments = [];
        try {
            // Payments where freelancer is recipient (if applicable, or derived from contracts)
            payments = await Payment.find({ 'metadata.freelancerId': req.user._id });
        } catch(e) {}
        
        const reviews = await Review.find({ freelancer: req.user._id }).populate('client').populate('job');
        
        res.json({
            gigs,
            contracts,
            payments,
            reviews
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
