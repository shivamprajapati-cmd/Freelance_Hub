const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { search, category, minBudget, maxBudget, sort } = req.query;
        let query = {};

        if (category && category !== 'All Categories') {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { skillsRequired: { $elemMatch: { $regex: search, $options: 'i' } } }
            ];
        }

        if (minBudget || maxBudget) {
            query.budget = {};
            if (minBudget) query.budget.$gte = Number(minBudget);
            if (maxBudget) query.budget.$lte = Number(maxBudget);
        }

        let sortQuery = { createdAt: -1 }; // Default: newest
        if (sort === 'budget-asc') sortQuery = { budget: 1 };
        else if (sort === 'budget-desc') sortQuery = { budget: -1 };
        else if (sort === 'oldest') sortQuery = { createdAt: 1 };

        const jobs = await Job.find(query).sort(sortQuery).populate('client', 'name email profileImage');
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate('client', 'name email profileImage');
        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }
        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private (Client only)
router.post('/', protect, authorize('client', 'admin'), upload.single('image'), async (req, res) => {
    try {
        const jobData = { ...req.body };

        if (req.file) {
            jobData.imageUrl = `/uploads/${req.file.filename}`;
        }

        // Process skillsRequired if it's a string from form-data
        if (jobData.skillsRequired && typeof jobData.skillsRequired === 'string') {
            jobData.skillsRequired = jobData.skillsRequired.split(',').map(skill => skill.trim()).filter(skill => skill !== '');
        }

        console.log('Posting job data:', jobData);
        const job = await Job.create({
            client: req.user._id,
            ...jobData
        });
        res.status(201).json(job);
    } catch (error) {
        console.error('Job Creation Error:', error);
        res.status(400).json({ message: error.message });
    }
});

// @desc    Update job status
// @route   PUT /api/jobs/:id/status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        // Check ownership
        if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        job.status = req.body.status;
        await job.save();
        res.json(job);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update job details
// @route   PUT /api/jobs/:id
// @access  Private (Client only/Owner)
router.put('/:id', protect, authorize('client', 'admin'), upload.single('image'), async (req, res) => {
    try {
        let job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        // Check ownership
        if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Only allow editing if job is open
        if (job.status !== 'open' && req.user.role !== 'admin') {
            return res.status(400).json({ message: 'Cannot edit a job that is not open' });
        }

        const updateData = { ...req.body };
        if (req.file) {
            updateData.imageUrl = `/uploads/${req.file.filename}`;
        }

        // Processing skillsRequired if it's a string from form-data
        if (updateData.skillsRequired && typeof updateData.skillsRequired === 'string') {
            updateData.skillsRequired = updateData.skillsRequired.split(',').map(skill => skill.trim());
        }

        job = await Job.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
        res.json(job);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private (Owner/Admin)
router.delete('/:id', protect, authorize('client', 'admin'), async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        // Check ownership
        if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Only allow deletion if job is open or cancelled
        if (job.status !== 'open' && job.status !== 'cancelled' && req.user.role !== 'admin') {
            return res.status(400).json({ message: 'Cannot delete a job that is in-progress or completed' });
        }

        await Job.findByIdAndDelete(req.params.id);
        
        // Optional: Remove associated proposals
        const Proposal = require('../models/Proposal');
        await Proposal.deleteMany({ job: req.params.id });

        res.json({ message: 'Job and associated proposals removed successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
