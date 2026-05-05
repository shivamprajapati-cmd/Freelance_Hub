import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaClock, FaTag, FaMoneyBillWave, FaPaperPlane, FaTrash } from 'react-icons/fa';
import { toast } from 'sonner';

const JobDetails = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bidAmount, setBidAmount] = useState('');
    const [coverLetter, setCoverLetter] = useState('');
    const [estimatedDays, setEstimatedDays] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [existingProposal, setExistingProposal] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchJobAndProposal = async () => {
            try {
                const { data: jobData } = await axios.get(`/api/jobs/${id}`);
                setJob(jobData);
                setBidAmount(jobData.budget);

                // If user is a freelancer, check for existing proposal
                if (user && user.role === 'freelancer') {
                    const { data: proposalData } = await axios.get(`/api/proposals/job/${id}/my`, {
                        headers: { Authorization: `Bearer ${user.token}` }
                    });
                    if (proposalData) {
                        setExistingProposal(proposalData);
                        setBidAmount(proposalData.bidAmount);
                        setCoverLetter(proposalData.coverLetter);
                        setEstimatedDays(proposalData.estimatedDays);
                    }
                }
            } catch (error) {
                console.error('Error fetching job details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobAndProposal();
    }, [id, user]);

    const handleProposalSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        if (parseFloat(bidAmount) > job.budget) {
            setMessage(`Bid amount cannot exceed the job's budget of ₹${job.budget}`);
            return;
        }

        setSubmitting(true);
        try {
            if (existingProposal) {
                // Update existing proposal
                const { data } = await axios.put(`/api/proposals/${existingProposal._id}`, {
                    bidAmount,
                    coverLetter,
                    estimatedDays
                }, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setExistingProposal(data);
                setMessage('Proposal updated successfully!');
            } else {
                // Create new proposal
                const { data } = await axios.post('/api/proposals', {
                    jobId: id,
                    bidAmount,
                    coverLetter,
                    estimatedDays
                }, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
                setExistingProposal(data);
                setMessage('Proposal submitted successfully!');
            }
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to process proposal.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;
    if (!job) return <div className="container py-5"><h3>Job not found</h3></div>;

    return (
        <div className="container py-4">
            <div className="row">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                        <img
                            src={job.imageUrl || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80'}
                            alt={job.title}
                            style={{ width: '100%', height: '350px', objectFit: 'cover' }}
                        />
                        <div className="card-body p-4">
                            <h1 className="fw-bold mb-3">{job.title}</h1>
                            <div className="d-flex flex-wrap gap-4 mb-4 text-muted border-bottom pb-4">
                                <span className="fw-bold text-dark">ID: {job.jobId || job._id?.slice(-6)}</span>
                                <span><FaTag className="text-primary me-2" /> {job.category}</span>
                                <span><FaClock className="text-primary me-2" /> Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                                <span><FaMoneyBillWave className="text-primary me-2" /> Budget: ₹{job.budget}</span>
                            </div>

                            <div className="job-description mb-5">
                                <h5 className="fw-bold mb-3">Project Description</h5>
                                <p className="lh-lg text-secondary" style={{ whiteSpace: 'pre-line' }}>
                                    {job.description}
                                </p>
                            </div>

                            <div className="skills-required">
                                <h5 className="fw-bold mb-3">Skills Required</h5>
                                <div className="d-flex flex-wrap gap-2">
                                    {job.skillsRequired.map((skill, index) => (
                                        <span key={index} className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-2 rounded-pill">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top detail-sidebar-card" style={{ top: '100px' }}>
                        {user?.role === 'freelancer' ? (
                            <>
                                <h5 className="fw-bold mb-4">{existingProposal ? 'Edit Your Proposal' : 'Submit a Proposal'}</h5>
                                {message && <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'}`}>{message}</div>}
                                {existingProposal && existingProposal.status !== 'pending' && (
                                    <div className="alert alert-info">This proposal has been {existingProposal.status} and can no longer be edited.</div>
                                )}
                                <form onSubmit={handleProposalSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Your Bid (₹) (Max: ₹{job.budget})</label>
                                        <input
                                            type="number"
                                            className="form-control form-control-lg"
                                            value={bidAmount}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val === '' || parseFloat(val) >= 0) setBidAmount(val);
                                            }}
                                            min="1"
                                            max={job.budget}
                                            required
                                            disabled={existingProposal && existingProposal.status !== 'pending'}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Estimated Days</label>
                                        <input
                                            type="number"
                                            className="form-control form-control-lg"
                                            value={estimatedDays}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val === '' || parseInt(val) >= 0) setEstimatedDays(val);
                                            }}
                                            placeholder="e.g. 7"
                                            min="1"
                                            required
                                            disabled={existingProposal && existingProposal.status !== 'pending'}
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="form-label fw-semibold">Cover Letter</label>
                                        <textarea
                                            className="form-control"
                                            rows="6"
                                            value={coverLetter}
                                            onChange={(e) => setCoverLetter(e.target.value)}
                                            placeholder="Explain why you're a good fit..."
                                            required
                                            disabled={existingProposal && existingProposal.status !== 'pending'}
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg w-100 fw-bold"
                                        disabled={submitting || (existingProposal && existingProposal.status !== 'pending')}
                                    >
                                        <FaPaperPlane className="me-2" />
                                        {submitting ? 'Processing...' : (existingProposal ? 'Update Proposal' : 'Send Proposal')}
                                    </button>
                                </form>
                            </>
                        ) : user?.role === 'client' && user?._id === job.client?._id ? (
                            <div className="text-center py-4">
                                <h5 className="fw-bold">Your Job Posting</h5>
                                <p className="text-muted">Currently receiving proposals</p>
                                <div className="d-grid gap-2">
                                    <Link to="/client-dashboard" className="btn btn-primary w-100 fw-bold">Manage Proposals</Link>
                                    {job.status === 'open' && (
                                        <button 
                                            className="btn btn-outline-danger w-100 fw-bold"
                                            onClick={async () => {
                                                if (window.confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) {
                                                    try {
                                                        await axios.delete(`/api/jobs/${job._id}`, {
                                                            headers: { Authorization: `Bearer ${user.token}` }
                                                        });
                                                        toast.success('Job deleted successfully!');
                                                        navigate('/client-dashboard');
                                                    } catch (error) {
                                                        toast.error(error.response?.data?.message || 'Failed to delete job.');
                                                    }
                                                }
                                            }}
                                        >
                                            <FaTrash className="me-2" /> Delete Posting
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="client-info-card bg-light p-3 rounded-4 mb-4 border border-primary border-opacity-10">
                                    <h6 className="fw-bold text-primary small text-uppercase mb-3">About the Client</h6>
                                    <div className="d-flex align-items-center gap-3">
                                        <img
                                            src={job.client?.profileImage || `https://ui-avatars.com/api/?name=${job.client?.name}&background=fff&color=4f46e5`}
                                            alt="Client"
                                            className="rounded-circle shadow-sm"
                                            width="50"
                                            height="50"
                                            style={{ objectFit: 'cover' }}
                                        />
                                        <div>
                                            <div className="fw-bold">{job.client?.name}</div>
                                            <div className="small text-muted">Business Client</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center py-4">
                                    <h5 className="fw-bold">Ready to apply?</h5>
                                    <p className="text-muted small">Log in as a freelancer to submit your proposal for this project.</p>
                                    <button onClick={() => navigate('/login')} className="btn btn-primary w-100 fw-bold">Login to Apply</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetails;
