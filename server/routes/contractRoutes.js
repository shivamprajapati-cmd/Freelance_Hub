const express = require('express');
const router = express.Router();
const Contract = require('../models/Contract');
const Proposal = require('../models/Proposal');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Hire a freelancer (Create contract)
// @route   POST /api/contracts
// @access  Private (Client only)
router.post('/', protect, authorize('client'), async (req, res) => {
    const { proposalId } = req.body;

    try {
        const proposal = await Proposal.findById(proposalId).populate('job');
        if (!proposal) return res.status(404).json({ message: 'Proposal not found' });

        // Verify job ownership
        if (proposal.job.client.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Create contract
        const contract = await Contract.create({
            job: proposal.job._id,
            client: req.user._id,
            freelancer: proposal.freelancer,
            proposal: proposalId,
            amount: proposal.bidAmount,
            status: 'active'
        });

        // Update proposal status
        proposal.status = 'accepted';
        await proposal.save();

        // Update job status
        const job = await Job.findById(proposal.job._id);
        job.status = 'in-progress';
        await job.save();

        // Notify and remove all other proposals for this job
        const otherProposals = await Proposal.find({
            job: proposal.job._id,
            _id: { $ne: proposalId }
        });

        const Notification = require('../models/Notification');
        for (const otherProposal of otherProposals) {
            await Notification.create({
                user: otherProposal.freelancer,
                title: 'Proposal Status Update',
                message: `Your proposal for the job "${job.title}" was not accepted as another freelancer was hired.`,
                type: 'info',
                link: `/jobs/${job._id}`
            });
        }

        await Proposal.deleteMany({
            job: proposal.job._id,
            _id: { $ne: proposalId }
        });

        res.status(201).json(contract);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Get all contracts for user
// @route   GET /api/contracts
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const filter = req.user.role === 'client'
            ? { client: req.user._id }
            : { freelancer: req.user._id };

        const contracts = await Contract.find(filter)
            .populate('job', 'title')
            .populate('client', 'name email profileImage')
            .populate('freelancer', 'name email profileImage');

        res.json(contracts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Mark contract as completed
// @route   PUT /api/contracts/:id/complete
// @access  Private (Client only)
router.put('/:id/complete', protect, authorize('client'), async (req, res) => {
    try {
        const contract = await Contract.findById(req.params.id);
        if (!contract) return res.status(404).json({ message: 'Contract not found' });

        if (contract.client.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        contract.status = 'completed';
        await contract.save();

        const job = await Job.findById(contract.job);
        job.status = 'completed';
        await job.save();

        res.json(contract);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update contract progress
// @route   PUT /api/contracts/:id/progress
// @access  Private (Freelancer only)
router.put('/:id/progress', protect, authorize('freelancer'), async (req, res) => {
    try {
        const { progress } = req.body;
        const contract = await Contract.findById(req.params.id);
        if (!contract) return res.status(404).json({ message: 'Contract not found' });

        if (contract.freelancer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        contract.progress = progress;
        await contract.save();

        res.json(contract);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const Message = require('../models/Message');

// @desc    Submit completed work
// @route   PUT /api/contracts/:id/submit
// @access  Private (Freelancer only)
router.put('/:id/submit', protect, authorize('freelancer'), async (req, res) => {
    try {
        const { workLink } = req.body;
        const contract = await Contract.findById(req.params.id);
        if (!contract) return res.status(404).json({ message: 'Contract not found' });

        if (contract.freelancer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        contract.submittedWork = workLink;
        contract.progress = 100;
        contract.submittedAt = Date.now();
        await contract.save();

        // Automatically Send Message to Client
        await Message.create({
            sender: req.user._id,
            receiver: contract.client,
            contract: contract._id,
            content: `I have submitted the work! You can view it here: ${workLink}`
        });

        // Notify Client about pending payment
        const Notification = require('../models/Notification');
        await Notification.create({
            user: contract.client,
            title: 'Work Submitted - Payment Pending',
            message: `Freelancer ${req.user.name} has submitted work. Please review and process the payment.`,
            type: 'warning',
            link: '/payments'
        });

        res.json(contract);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Undo hire (Cancel contract)
// @route   DELETE /api/contracts/undo/:proposalId
// @access  Private (Client only)
router.delete('/undo/:proposalId', protect, authorize('client'), async (req, res) => {
    try {
        const contract = await Contract.findOne({
            proposal: req.params.proposalId,
            client: req.user._id,
            status: 'active'
        });

        if (!contract) return res.status(404).json({ message: 'Active contract not found for this proposal' });

        // Restore proposal status
        const proposal = await Proposal.findById(req.params.proposalId);
        if (proposal) {
            proposal.status = 'pending';
            await proposal.save();
        }

        // Restore job status
        const job = await Job.findById(contract.job);
        if (job) {
            job.status = 'open';
            await job.save();
        }

        // Delete the contract
        await Contract.findByIdAndDelete(contract._id);

        res.json({ message: 'Hire undone successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
