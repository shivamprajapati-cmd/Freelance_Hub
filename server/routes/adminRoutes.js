const express = require('express');
const router = express.Router();
const User = require('../models/User');
const FreelancerProfile = require('../models/FreelancerProfile');
const ClientProfile = require('../models/ClientProfile');
const Gig = require('../models/Gig');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes here are protected
router.use(protect);

// @desc    Submit a complaint (Any logged in user)
// @route   POST /api/admin/complaints/submit
router.post('/complaints/submit', async (req, res) => {
    try {
        const complaint = await Complaint.create({
            user: req.user._id,
            subject: req.body.subject,
            message: req.body.message
        });

        // Notify all admins
        const admins = await User.find({ role: 'admin' });
        for (const admin of admins) {
            await Notification.create({
                user: admin._id,
                title: 'New Complaint Filed',
                message: `User ${req.user.name} has filed a new complaint: "${req.body.subject}"`,
                link: '/admin/dashboard',
                type: 'warning'
            });
        }

        res.status(201).json(complaint);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.use(authorize('admin'));

// --- User Management ---
// @desc    Get all users
// @route   GET /api/admin/users
router.get('/users', async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        await User.deleteOne({ _id: req.params.id });
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- Profile Verification ---
// @desc    Get unverified/all profiles
// @route   GET /api/admin/profiles
router.get('/profiles', async (req, res) => {
    try {
        const profiles = await FreelancerProfile.find({}).populate('user', 'name email');

        // Filter profiles: Only show those who have at least one gig
        const profilesWithGigs = [];
        for (const profile of profiles) {
            const hasGigs = await Gig.exists({ freelancer: profile.user?._id });
            if (hasGigs) {
                profilesWithGigs.push(profile);
            }
        }

        res.json(profilesWithGigs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Verify profile
// @route   PUT /api/admin/profiles/:id/verify
router.put('/profiles/:id/verify', async (req, res) => {
    try {
        const profile = await FreelancerProfile.findById(req.params.id);
        if (!profile) return res.status(404).json({ message: 'Profile not found' });
        profile.isVerified = req.body.isVerified;
        await profile.save();
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- Service (Gig) Management ---
// @desc    Get all gigs
// @route   GET /api/admin/gigs
router.get('/gigs', async (req, res) => {
    try {
        const gigs = await Gig.find({}).populate('freelancer', 'name email');
        res.json(gigs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update gig status/details
// @route   PUT /api/admin/gigs/:id
router.put('/gigs/:id', async (req, res) => {
    try {
        const gig = await Gig.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('freelancer', 'name email');
        res.json(gig);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete gig
// @route   DELETE /api/admin/gigs/:id
router.delete('/gigs/:id', async (req, res) => {
    try {
        await Gig.findByIdAndDelete(req.params.id);
        res.json({ message: 'Gig removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- Category Management ---
// @desc    Get all categories
// @route   GET /api/admin/categories
router.get('/categories', async (req, res) => {
    try {
        const categories = await Category.find({});
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create category
// @route   POST /api/admin/categories
router.post('/categories', async (req, res) => {
    try {
        const category = await Category.create(req.body);
        res.status(201).json(category);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Delete category
// @route   DELETE /api/admin/categories/:id
router.delete('/categories/:id', async (req, res) => {
    try {
        await Category.findByIdAndDelete(req.params.id);
        res.json({ message: 'Category removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- Complaints Management ---
// @desc    Get all complaints
// @route   GET /api/admin/complaints
router.get('/complaints', async (req, res) => {
    try {
        const complaints = await Complaint.find({}).populate('user', 'name email');
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Resolve complaint
// @route   PUT /api/admin/complaints/:id
router.put('/complaints/:id', async (req, res) => {
    try {
        const complaint = await Complaint.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete complaint
// @route   DELETE /api/admin/complaints/:id
router.delete('/complaints/:id', async (req, res) => {
    try {
        await Complaint.findByIdAndDelete(req.params.id);
        res.json({ message: 'Complaint removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- Job Management ---
// @desc    Get all jobs
// @route   GET /api/admin/jobs
router.get('/jobs', async (req, res) => {
    try {
        const Job = require('../models/Job');
        const jobs = await Job.find({}).populate('client', 'name email');
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update job status/details (Admin)
// @route   PUT /api/admin/jobs/:id
router.put('/jobs/:id', async (req, res) => {
    try {
        const Job = require('../models/Job');
        const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('client', 'name email');
        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete job (Admin)
// @route   DELETE /api/admin/jobs/:id
router.delete('/jobs/:id', async (req, res) => {
    try {
        const Job = require('../models/Job');
        const Proposal = require('../models/Proposal');
        await Job.findByIdAndDelete(req.params.id);
        await Proposal.deleteMany({ job: req.params.id });
        res.json({ message: 'Job and associated proposals removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- Contract Management ---
// @desc    Get all contracts
// @route   GET /api/admin/contracts
router.get('/contracts', async (req, res) => {
    try {
        const Contract = require('../models/Contract');
        const contracts = await Contract.find({})
            .populate('job', 'title jobId')
            .populate('client', 'name email')
            .populate('freelancer', 'name email');
        res.json(contracts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
