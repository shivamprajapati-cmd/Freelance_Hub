const mongoose = require('mongoose');

const GigSchema = new mongoose.Schema({
    freelancer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Freelancer reference is missing']
    },
    title: {
        type: String,
        required: [true, 'Please add a gig title'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a gig description']
    },
    price: {
        type: Number,
        required: [true, 'Please add a price'],
        min: [1, 'Price must be at least 1']
    },
    deliveryTime: {
        type: Number, // in days
        required: [true, 'Please add delivery time in days'],
        min: [1, 'Delivery time must be at least 1 day']
    },
    category: {
        type: String,
        required: [true, 'Please add a category']
    },
    imageUrl: {
        type: String,
        default: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80'
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'paused', 'rejected'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Gig', GigSchema);
