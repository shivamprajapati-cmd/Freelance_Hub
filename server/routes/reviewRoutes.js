const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Contract = require('../models/Contract');
const { protect } = require('../middleware/authMiddleware');

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private (Client only)
router.post('/', protect, async (req, res) => {
    const { jobId, freelancerId, rating, comment } = req.body;

    try {
        const review = await Review.create({
            job: jobId,
            client: req.user._id,
            freelancer: freelancerId,
            rating,
            comment
        });

        res.status(201).json(review);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Get reviews for a freelancer
// @route   GET /api/reviews/freelancer/:id
// @access  Public
router.get('/freelancer/:id', async (req, res) => {
    try {
        const reviews = await Review.find({ freelancer: req.params.id })
            .populate('client', 'name')
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
