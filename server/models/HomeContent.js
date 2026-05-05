const mongoose = require('mongoose');

const homeContentSchema = new mongoose.Schema({
    heroTitle: {
        type: String,
        default: 'Find the perfect freelancer for your next big thing.'
    },
    heroSubtitle: {
        type: String,
        default: 'FreelanceHub is a minimalist, high-performance marketplace connecting elite talent with innovative companies.'
    },
    heroImages: [{
        type: String, // URLs to images
    }],
    activeHeroImage: {
        type: String,
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('HomeContent', homeContentSchema);
