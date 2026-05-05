const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const User = require('./models/User');
// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/freelance-hub';

const seedAdmin = async () => {
    try {
        if (process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
            const adminExists = await User.findOne({ email: process.env.ADMIN_USERNAME });
            if (!adminExists) {
                await User.create({
                    name: 'System Admin',
                    email: process.env.ADMIN_USERNAME,
                    password: process.env.ADMIN_PASSWORD,
                    role: 'admin'
                });
                console.log('Admin user automatically seeded.');
            }
        }
    } catch (error) {
        console.error('Error seeding admin:', error);
    }
};

mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('MongoDB Connected');
        await seedAdmin();
    })
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/profiles', require('./routes/profileRoutes'));
app.use('/api/proposals', require('./routes/proposalRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/contracts', require('./routes/contractRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/gigs', require('./routes/gigRoutes'));
app.use('/api/home-content', require('./routes/homeRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));

app.get('/', (req, res) => {
    res.send('Freelance Hub API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'production' ? {} : err.message
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
