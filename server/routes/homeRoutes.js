const express = require('express');
const router = express.Router();
const HomeContent = require('../models/HomeContent');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Get home content
// @route   GET /api/home-content
// @access  Public
router.get('/', async (req, res) => {
    try {
        let content = await HomeContent.findOne();
        if (!content) {
            // Create default if none exists
            content = await HomeContent.create({});
        }
        res.json(content);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const upload = require('../middleware/upload');

// @desc    Upload hero image
// @route   POST /api/home-content/upload
// @access  Private (Admin only)
router.post('/upload', protect, authorize('admin'), upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Please upload an image' });
    }
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ url: imageUrl });
});

// @desc    Update home content
// @route   PUT /api/home-content
// @access  Private (Admin only)
router.put('/', protect, authorize('admin'), async (req, res) => {
    try {
        let content = await HomeContent.findOne();
        if (!content) {
            content = new HomeContent(req.body);
        } else {
            content.heroTitle = req.body.heroTitle || content.heroTitle;
            content.heroSubtitle = req.body.heroSubtitle || content.heroSubtitle;
            content.heroImages = req.body.heroImages || content.heroImages;
            content.activeHeroImage = req.body.activeHeroImage || content.activeHeroImage;
        }
        const updatedContent = await content.save();
        res.json(updatedContent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
