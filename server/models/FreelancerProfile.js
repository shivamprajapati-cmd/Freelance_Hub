const mongoose = require('mongoose');

const FreelancerProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bio: {
        type: String,
        required: [true, 'Please add a bio']
    },
    skills: {
        type: [String],
        required: [true, 'Please add at least one skill']
    },
    hourlyRate: {
        type: Number,
        required: [true, 'Please add an hourly rate'],
        min: [1, 'Hourly rate must be at least 1']
    },
    experience: {
        type: String,
        default: 'Not specified'
    },
    portfolio: [String], // Array of project links
    profileImage: {
        type: String,
        default: ''
    },
    paymentDetails: {
        bankName: String,
        accountNumber: String,
        ifscCode: String,
        upiId: String
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('FreelancerProfile', FreelancerProfileSchema);
