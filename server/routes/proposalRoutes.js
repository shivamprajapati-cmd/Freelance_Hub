const express = require('express');
const router = express.Router();
const Proposal = require('../models/Proposal');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Submit a proposal
// @route   POST /api/proposals
// @access  Private (Freelancer only)
router.post('/', protect, authorize('freelancer'), async (req, res) => {
    const { jobId, bidAmount, coverLetter, estimatedDays } = req.body;

    try {
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        // Check if freelancer already submitted a proposal
        const existingProposal = await Proposal.findOne({ job: jobId, freelancer: req.user._id });
        if (existingProposal) {
            return res.status(400).json({ message: 'You have already submitted a proposal for this job. You can edit your existing proposal instead.' });
        }

        // Check if bid amount is higher than job budget
        if (bidAmount > job.budget) {
            return res.status(400).json({ message: `Bid amount cannot be higher than the job's budget ($${job.budget})` });
        }

        const proposal = await Proposal.create({
            job: jobId,
            freelancer: req.user._id,
            bidAmount,
            coverLetter,
            estimatedDays
        });

        // Notify Client
        const Notification = require('../models/Notification');
        await Notification.create({
            user: job.client,
            title: 'New Proposal Received',
            message: `You received a new proposal for "${job.title}" from ${req.user.name}.`,
            type: 'success',
            link: '/client-dashboard'
        });

        res.status(201).json(proposal);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Update a proposal
// @route   PUT /api/proposals/:id
// @access  Private (Freelancer only/Owner)
router.put('/:id', protect, authorize('freelancer'), async (req, res) => {
    const { bidAmount, coverLetter, estimatedDays } = req.body;

    try {
        let proposal = await Proposal.findById(req.params.id).populate('job');
        if (!proposal) return res.status(404).json({ message: 'Proposal not found' });

        // Check ownership
        if (proposal.freelancer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Only allow editing if proposal is pending
        if (proposal.status !== 'pending') {
            return res.status(400).json({ message: 'Cannot edit a proposal that has already been processed' });
        }

        // Check if bid amount is higher than job budget
        if (bidAmount > proposal.job.budget) {
            return res.status(400).json({ message: `Bid amount cannot be higher than the job's budget ($${proposal.job.budget})` });
        }

        proposal = await Proposal.findByIdAndUpdate(req.params.id, {
            bidAmount,
            coverLetter,
            estimatedDays
        }, { new: true });

        res.json(proposal);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Get proposals for a job
// @route   GET /api/proposals/job/:jobId
// @access  Private (Client of job only)
router.get('/job/:jobId', protect, async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        // Only client who posted the job can see proposals
        if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const proposals = await Proposal.find({ job: req.params.jobId }).populate('freelancer', 'name email profileImage');
        res.json(proposals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all proposals for client's jobs
// @route   GET /api/proposals/client
// @access  Private (Client only)
router.get('/client', protect, authorize('client'), async (req, res) => {
    try {
        const jobs = await Job.find({ client: req.user._id });
        const jobIds = jobs.map(job => job._id);

        const proposals = await Proposal.find({ job: { $in: jobIds } })
            .populate('job', 'title')
            .populate('freelancer', 'name email profileImage');

        res.json(proposals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get my proposal for a specific job

// @desc    Get my proposals
// @route   GET /api/proposals/me
// @access  Private (Freelancer only)
router.get('/me', protect, authorize('freelancer'), async (req, res) => {
    try {
        const proposals = await Proposal.find({ freelancer: req.user._id }).populate('job', 'title status');
        res.json(proposals);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a direct-hire proposal (Accepted by default)
// @route   POST /api/proposals/direct-hire
// @access  Private (Client only)
router.post('/direct-hire', protect, authorize('client'), async (req, res) => {
    const { jobId, freelancerId } = req.body;

    try {
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        const proposal = await Proposal.create({
            job: jobId,
            freelancer: freelancerId,
            bidAmount: job.budget,
            coverLetter: 'Direct Hire Invitation - Client wants to work with you specifically.',
            estimatedDays: 7, // Default
            status: 'pending' // Freelancer must accept/reject
        });

        res.status(201).json(proposal);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Update proposal status (Accept/Reject for invitations)
// @route   PUT /api/proposals/:id/status
// @access  Private (Freelancer only)
router.put('/:id/status', protect, authorize('freelancer'), async (req, res) => {
    try {
        const { status } = req.body;
        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const proposal = await Proposal.findById(req.params.id);
        if (!proposal) return res.status(404).json({ message: 'Proposal not found' });

        if (proposal.freelancer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        proposal.status = status;
        await proposal.save();

        if (status === 'accepted') {
            // Update job status
            const job = await Job.findById(proposal.job);
            if (job) {
                job.status = 'in-progress';
                await job.save();
            }

            // Notify and remove all other proposals for this job
            const otherProposals = await Proposal.find({
                job: proposal.job,
                _id: { $ne: req.params.id }
            });

            const Notification = require('../models/Notification');
            for (const otherProposal of otherProposals) {
                await Notification.create({
                    user: otherProposal.freelancer,
                    title: 'Proposal Status Update',
                    message: `Your proposal for the job "${job ? job.title : 'a project'}" was not accepted as another freelancer was hired.`,
                    type: 'info',
                    link: `/jobs/${proposal.job}`
                });
            }

            await Proposal.deleteMany({
                job: proposal.job,
                _id: { $ne: req.params.id }
            });
        }

        res.json(proposal);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Withdraw a proposal
// @route   DELETE /api/proposals/:id
// @access  Private (Freelancer only/Owner)
router.delete('/:id', protect, authorize('freelancer'), async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.id);
        if (!proposal) return res.status(404).json({ message: 'Proposal not found' });

        // Check ownership
        if (proposal.freelancer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Only allow deleting if proposal is pending
        if (proposal.status !== 'pending') {
            return res.status(400).json({ message: 'Cannot withdraw a proposal that has already been processed' });
        }

        await proposal.deleteOne();
        res.json({ message: 'Proposal withdrawn successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
