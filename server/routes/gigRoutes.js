const express = require('express');
const router = express.Router();
const Gig = require('../models/Gig');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// @desc    Get all active gigs
// @route   GET /api/gigs
// @access  Public
router.get('/', async (req, res) => {
    try {
        const FreelancerProfile = require('../models/FreelancerProfile');
        const gigs = await Gig.find({ status: 'active' }).populate('freelancer', 'name email profileImage');

        // Filter gigs based on freelancer verification status
        const verifiedGigs = (await Promise.all(gigs.map(async (gig) => {
            const profile = await FreelancerProfile.findOne({ user: gig.freelancer?._id });
            if (profile && profile.isVerified) {
                const gigObj = gig.toObject();
                if (gigObj.freelancer) {
                    gigObj.freelancer.profileImage = profile.profileImage;
                }
                return gigObj;
            }
            return null;
        }))).filter(Boolean);

        res.json(verifiedGigs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get current freelancer's gigs
// @route   GET /api/gigs/my-gigs
// @access  Private (Freelancer only)
router.get('/my-gigs', protect, authorize('freelancer'), async (req, res) => {
    try {
        const gigs = await Gig.find({ freelancer: req.user._id });
        res.json(gigs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a gig
// @route   POST /api/gigs
// @access  Private (Freelancer only)
router.post('/', protect, authorize('freelancer'), upload.single('image'), async (req, res) => {
    try {
        console.log('Creating Gig with data:', req.body);
        const gigData = { ...req.body };

        if (req.file) {
            gigData.imageUrl = `/uploads/${req.file.filename}`;
        }

        const gig = await Gig.create({
            ...gigData,
            freelancer: req.user._id
        });
        console.log('Gig created successfully:', gig._id);
        res.status(201).json(gig);
    } catch (error) {
        console.error('Gig creation failed:', error.message);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(400).json({ message: error.message });
    }
});

// @desc    Update a gig
// @route   PUT /api/gigs/:id
// @access  Private (Freelancer only)
router.put('/:id', protect, authorize('freelancer'), upload.single('image'), async (req, res) => {
    try {
        let gig = await Gig.findById(req.params.id);
        if (!gig) return res.status(404).json({ message: 'Gig not found' });

        if (gig.freelancer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const gigData = { ...req.body };
        if (req.file) {
            gigData.imageUrl = `/uploads/${req.file.filename}`;
        }

        gig = await Gig.findByIdAndUpdate(req.params.id, gigData, { new: true });
        res.json(gig);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Delete a gig
// @route   DELETE /api/gigs/:id
// @access  Private (Freelancer only)
router.delete('/:id', protect, authorize('freelancer'), async (req, res) => {
    try {
        const gig = await Gig.findById(req.params.id);
        if (!gig) return res.status(404).json({ message: 'Gig not found' });

        if (gig.freelancer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Gig.deleteOne({ _id: req.params.id });
        res.json({ message: 'Gig removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
