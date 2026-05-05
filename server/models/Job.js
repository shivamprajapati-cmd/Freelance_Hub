const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please add a job title'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a job description']
    },
    category: {
        type: String,
        required: [true, 'Please add a category']
    },
    budget: {
        type: Number,
        required: [true, 'Please add a budget'],
        min: [1, 'Budget must be at least 1']
    },
    skillsRequired: {
        type: [String],
        required: [true, 'Please add required skills']
    },
    status: {
        type: String,
        enum: ['open', 'in-progress', 'completed', 'cancelled'],
        default: 'open'
    },
    imageUrl: {
        type: String,
        default: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80'
    },
    jobId: {
        type: String,
        unique: true,
        sparse: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

JobSchema.pre('save', async function () {
    if (!this.jobId) {
        const year = new Date().getFullYear();
        const random = Math.random().toString(36).substring(2, 6).toUpperCase();
        this.jobId = `JOB-${year}-${random}`;
    }
});

module.exports = mongoose.model('Job', JobSchema);
