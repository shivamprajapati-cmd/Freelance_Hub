import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaUser, FaStar, FaAward, FaRupeeSign, FaEnvelope, FaBriefcase, FaClock } from 'react-icons/fa';

const FreelancerProfileDetail = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [freelancer, setFreelancer] = useState(null);
    const [profile, setProfile] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [gigs, setGigs] = useState([]);
    const [myJobs, setMyJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState('');
    const [loading, setLoading] = useState(true);
    const [hiring, setHiring] = useState(false);

    useEffect(() => {
        const fetchFreelancerData = async () => {
            try {
                const { data: userData } = await axios.get(`/api/profiles/freelancers/${id}`);
                setFreelancer(userData.user);
                setProfile(userData.profile);
                setReviews(userData.reviews);
                setGigs(userData.gigs || []);

                if (user?.role === 'client') {
                    const { data: jobData } = await axios.get('/api/jobs');
                    setMyJobs(jobData.filter(j => j.client?._id === user._id && j.status === 'open'));
                }
            } catch (error) {
                console.error('Error fetching freelancer profile:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchFreelancerData();
    }, [id, user]);

    const handleDirectHire = async () => {
        if (!selectedJob) {
            alert('Please select a job to hire for.');
            return;
        }

        if (!window.confirm(`Are you sure you want to hire ${freelancer.name} for this project?`)) return;

        setHiring(true);
        try {
            const { data: proposal } = await axios.post('/api/proposals/direct-hire', {
                jobId: selectedJob,
                freelancerId: id
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            await axios.post('/api/contracts', { proposalId: proposal._id }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            alert('Freelancer hired successfully!');
            navigate('/client-dashboard');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to hire freelancer.');
        } finally {
            setHiring(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;
    if (!freelancer) return <div className="container py-5"><h3>Freelancer not found</h3></div>;

    const avgRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : 'New';

    return (
        <div className="container py-5">
            <div className="row">
                <div className="col-lg-8">
                    {/* Header Card */}
                    <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                        <div className="d-flex align-items-center gap-4 flex-wrap flex-md-nowrap">
                            <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center overflow-hidden" style={{ width: '120px', height: '120px', minWidth: '120px' }}>
                                <img
                                    src={profile?.profileImage || `https://ui-avatars.com/api/?name=${freelancer.name}&background=6366f1&color=fff&size=128`}
                                    alt={freelancer.name}
                                    className="w-100 h-100 object-fit-cover shadow-sm"
                                />
                            </div>
                            <div className="flex-grow-1">
                                <div className="d-flex justify-content-between align-items-start">
                                    <div>
                                        <h2 className="fw-bold mb-1">{freelancer.name}</h2>
                                        <p className="text-muted mb-2"><FaEnvelope className="me-2" /> {freelancer.email}</p>
                                    </div>
                                    <div className="text-end">
                                        <div className="text-warning h4 mb-0">
                                            <FaStar /> <span className="text-dark fw-bold">{avgRating}</span>
                                        </div>
                                        <span className="text-muted small">({reviews.length} Reviews)</span>
                                    </div>
                                </div>
                                <div className="d-flex gap-3 mt-2 flex-wrap">
                                    <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill"><FaAward className="me-1" /> Top Rated</span>
                                    <span className="badge bg-blue-subtle text-primary px-3 py-2 rounded-pill"><FaRupeeSign className="me-1" /> {profile?.hourlyRate || '45'} / hr</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bio & Skills */}
                    <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                        <h5 className="fw-bold mb-3">About Me</h5>
                        <p className="text-secondary lh-lg mb-4">
                            {profile?.bio || 'Professional digital expert with years of experience in delivering high-quality results.'}
                        </p>

                        <h5 className="fw-bold mb-3">Skills</h5>
                        <div className="d-flex flex-wrap gap-2">
                            {(profile?.skills || []).map((skill, i) => (
                                <span key={i} className="badge bg-light text-dark border px-3 py-2 rounded-pill">{skill}</span>
                            ))}
                        </div>
                    </div>

                    {/* Gigs Section */}
                    <div className="mt-5">
                        <h4 className="fw-bold mb-4">Services Offered (Gigs)</h4>
                        <div className="row g-4">
                            {gigs.length > 0 ? gigs.map(gig => (
                                <div className="col-md-6" key={gig._id}>
                                    <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden border">
                                        <img src={gig.imageUrl || 'https://via.placeholder.com/400x250'} className="card-img-top" alt={gig.title} style={{ height: '180px', objectFit: 'cover' }} />
                                        <div className="card-body p-4">
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <span className="badge bg-primary bg-opacity-10 text-primary small">{gig.category}</span>
                                                <span className="fw-bold text-success font-monospace h5 mb-0">₹{gig.price}</span>
                                            </div>
                                            <h6 className="fw-bold mb-3 text-dark">{gig.title}</h6>
                                            <div className="d-flex align-items-center gap-3 text-muted small mt-auto pt-2 border-top">
                                                <span><FaClock className="me-1" /> {gig.deliveryTime}d Delivery</span>
                                                <span><FaBriefcase className="me-1" /> Active</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="col-12">
                                    <div className="p-5 bg-light rounded-4 text-center text-muted">
                                        <FaRocket size={30} className="mb-3 opacity-25" />
                                        <p className="mb-0">No service packages listed by this freelancer yet.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Reviews */}
                    <h4 className="fw-bold mb-4 mt-5">Client Reviews</h4>
                    {reviews.length > 0 ? reviews.map(review => (
                        <div className="card border-0 shadow-sm rounded-4 p-4 mb-3" key={review._id}>
                            <div className="d-flex justify-content-between mb-2">
                                <h6 className="fw-bold mb-0">{review.client?.name}</h6>
                                <div className="text-warning">
                                    {[...Array(review.rating)].map((_, i) => <FaStar key={i} />)}
                                </div>
                            </div>
                            <p className="text-muted small mb-3">{new Date(review.createdAt).toLocaleDateString()}</p>
                            <p className="mb-0 text-secondary">"{review.comment}"</p>
                        </div>
                    )) : (
                        <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                            <p className="text-muted mb-0">No reviews yet for this freelancer.</p>
                        </div>
                    )}
                </div>

                <div className="col-lg-4">
                    {user?.role === 'client' && (
                        <div className="card border-0 shadow-sm rounded-4 p-4 sticky-top detail-sidebar-card" style={{ top: '100px' }}>
                            <h5 className="fw-bold mb-4">Hire {freelancer.name.split(' ')[0]}</h5>
                            <div className="mb-4">
                                <label className="form-label fw-semibold">Select your project</label>
                                <select
                                    className="form-select form-select-lg"
                                    value={selectedJob}
                                    onChange={(e) => setSelectedJob(e.target.value)}
                                >
                                    <option value="">Choose a job...</option>
                                    {myJobs.map(job => (
                                        <option key={job._id} value={job._id}>{job.title}</option>
                                    ))}
                                </select>
                                {myJobs.length === 0 && (
                                    <div className="alert alert-warning small mt-2 py-2">
                                        You don't have any open jobs. <Link to="/post-job" className="fw-bold">Post a job</Link> first.
                                    </div>
                                )}
                            </div>
                            <button
                                className="btn btn-primary btn-lg w-100 fw-bold shadow-sm"
                                onClick={handleDirectHire}
                                disabled={hiring || myJobs.length === 0}
                            >
                                <FaBriefcase className="me-2" /> {hiring ? 'Hiring...' : 'Hire Now'}
                            </button>
                            <p className="text-muted small text-center mt-3">
                                Hiring directly will create an active contract for the selected project.
                            </p>
                        </div>
                    )}

                    {!user && (
                        <div className="card border-0 shadow-sm rounded-4 p-4 text-center">
                            <h5 className="fw-bold mb-3">Ready to Hire?</h5>
                            <p className="text-muted small mb-4">Log in as a client to hire this expert for your next project.</p>
                            <button onClick={() => navigate('/login')} className="btn btn-primary w-100 fw-bold">Login to Hire</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FreelancerProfileDetail;
