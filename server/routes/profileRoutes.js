const express = require('express');
const router = express.Router();
const FreelancerProfile = require('../models/FreelancerProfile');
const ClientProfile = require('../models/ClientProfile');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// @desc    Get all freelancer users with profiles and ratings
// @route   GET /api/profiles/freelancers
// @access  Public
router.get('/freelancers', async (req, res) => {
    try {
        const User = require('../models/User');
        const Review = require('../models/Review');

        const freelancers = await User.find({ role: 'freelancer' }).select('-password');

        const freelancersWithData = (await Promise.all(freelancers.map(async (f) => {
            const profile = await FreelancerProfile.findOne({ user: f._id });
            const reviews = await Review.find({ freelancer: f._id });
            const avgRating = reviews.length > 0
                ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
                : 5;

            // Only return if profile exists and is verified
            if (!profile || !profile.isVerified) return null;

            return {
                ...f._doc,
                profile,
                avgRating: avgRating.toFixed(1),
                reviewCount: reviews.length
            };
        }))).filter(Boolean);

        res.json(freelancersWithData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get single freelancer user with profile and reviews
// @route   GET /api/profiles/freelancers/:id
// @access  Public
router.get('/freelancers/:id', async (req, res) => {
    try {
        const User = require('../models/User');
        const Review = require('../models/Review');

        const user = await User.findById(req.params.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        const profile = await FreelancerProfile.findOne({ user: req.params.id });
        const reviews = await Review.find({ freelancer: req.params.id }).populate('client', 'name');

        const Gig = require('../models/Gig');
        const gigs = await Gig.find({ freelancer: req.params.id, status: 'active' });

        res.json({
            user,
            profile,
            reviews,
            gigs
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get current user profile
// @route   GET /api/profiles/me
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        let profile;
        if (req.user.role === 'freelancer') {
            profile = await FreelancerProfile.findOne({ user: req.user._id }).populate('user', 'name email');
        } else {
            profile = await ClientProfile.findOne({ user: req.user._id }).populate('user', 'name email');
        }

        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create or update profile
// @route   POST /api/profiles
// @access  Private
router.post('/', protect, upload.single('image'), async (req, res) => {
    try {
        const profileData = { ...req.body };

        if (req.file) {
            profileData.profileImage = `/uploads/${req.file.filename}`;
        }

        if (req.user.role === 'freelancer') {
            // Freelancer specific processing
            if (profileData.skills) {
                profileData.skills = Array.isArray(profileData.skills)
                    ? profileData.skills
                    : profileData.skills.split(',').map(s => s.trim());
            }
            if (profileData.portfolio && typeof profileData.portfolio === 'string') {
                profileData.portfolio = profileData.portfolio.split(',').map(p => p.trim());
            }

            // Handle nested paymentDetails from FormData
            if (req.body['paymentDetails[bankName]'] !== undefined) {
                profileData.paymentDetails = {
                    bankName: req.body['paymentDetails[bankName]'],
                    accountNumber: req.body['paymentDetails[accountNumber]'],
                    ifscCode: req.body['paymentDetails[ifscCode]'],
                    upiId: req.body['paymentDetails[upiId]']
                };

                // Remove the flat fields to keep profileData clean
                delete profileData['paymentDetails[bankName]'];
                delete profileData['paymentDetails[accountNumber]'];
                delete profileData['paymentDetails[ifscCode]'];
                delete profileData['paymentDetails[upiId]'];
            }

            let profile = await FreelancerProfile.findOne({ user: req.user._id });
            if (profile) {
                profile = await FreelancerProfile.findOneAndUpdate(
                    { user: req.user._id },
                    { $set: profileData },
                    { new: true }
                );
            } else {
                profile = new FreelancerProfile({ ...profileData, user: req.user._id });
                await profile.save();
            }

            // Sync with User model
            if (profileData.profileImage) {
                const User = require('../models/User');
                await User.findByIdAndUpdate(req.user._id, { profileImage: profileData.profileImage });
            }

            return res.json(profile);
        } else {
            // Client specific processing
            let profile = await ClientProfile.findOne({ user: req.user._id });
            if (profile) {
                profile = await ClientProfile.findOneAndUpdate(
                    { user: req.user._id },
                    { $set: profileData },
                    { new: true }
                );
            } else {
                profile = new ClientProfile({ ...profileData, user: req.user._id });
                await profile.save();
            }

            // Sync with User model
            if (profileData.profileImage) {
                const User = require('../models/User');
                await User.findByIdAndUpdate(req.user._id, { profileImage: profileData.profileImage });
            }

            return res.json(profile);
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
