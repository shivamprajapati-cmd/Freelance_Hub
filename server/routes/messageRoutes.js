const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Contract = require('../models/Contract');
const { protect } = require('../middleware/authMiddleware');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
router.post('/', protect, async (req, res) => {
    const { receiverId, contractId, content } = req.body;

    try {
        const message = await Message.create({
            sender: req.user._id,
            receiver: receiverId,
            contract: contractId,
            content
        });

        const populatedMessage = await Message.findById(message._id)
            .populate('sender', 'name')
            .populate('receiver', 'name');

        res.status(201).json(populatedMessage);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Get messages for a specific contract
// @route   GET /api/messages/:contractId
// @access  Private
router.get('/:contractId', protect, async (req, res) => {
    try {
        const messages = await Message.find({ contract: req.params.contractId })
            .populate('sender', 'name')
            .populate('receiver', 'name')
            .sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get unread message counts for all contracts
// @route   GET /api/messages/unread-counts
// @access  Private
router.get('/unread/counts', protect, async (req, res) => {
    try {
        const counts = await Message.aggregate([
            { $match: { receiver: req.user._id, isRead: false } },
            { $group: { _id: '$contract', count: { $sum: 1 } } }
        ]);
        res.json(counts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Mark messages as read for a contract
// @route   PUT /api/messages/:contractId/read
// @access  Private
router.put('/:contractId/read', protect, async (req, res) => {
    try {
        await Message.updateMany(
            { contract: req.params.contractId, receiver: req.user._id, isRead: false },
            { isRead: true }
        );
        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
