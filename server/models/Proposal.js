const mongoose = require('mongoose');

const ProposalSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    freelancer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bidAmount: {
        type: Number,
        required: [true, 'Please add a bid amount'],
        min: [1, 'Bid amount must be at least 1']
    },
    coverLetter: {
        type: String,
        required: [true, 'Please add a cover letter']
    },
    estimatedDays: {
        type: Number,
        required: [true, 'Please add estimated days to complete'],
        min: [1, 'Estimated days must be at least 1']
    },
    status: {
        type: String,
        enum: ['pending', 'accepted', 'rejected'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Proposal', ProposalSchema);
