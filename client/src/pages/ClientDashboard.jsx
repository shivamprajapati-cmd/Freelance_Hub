import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FaPlus, FaBriefcase, FaUsers, FaCheckCircle, FaClock, FaSearch, FaStar, FaComments, FaEdit, FaHandshake, FaChartPie, FaTrash } from 'react-icons/fa';
import { toast } from 'sonner';
import ClientReports from '../components/reports/ClientReports';
import ReviewModal from '../components/ReviewModal';
import ChatModal from '../components/ChatModal';
import EditJobModal from '../components/EditJobModal';

const ClientDashboard = () => {
    const { user } = useContext(AuthContext);
    const [jobs, setJobs] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [allProposals, setAllProposals] = useState([]);
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [proposalsLoading, setProposalsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('jobs');
    const [selectedContract, setSelectedContract] = useState(null);
    const [showChat, setShowChat] = useState(false);
    const [unreadCounts, setUnreadCounts] = useState({});
    const [totalUnreadMessages, setTotalUnreadMessages] = useState(0);
    const [profileImage, setProfileImage] = useState(null);

    // Filtering State for Proposals
    const [filterName, setFilterName] = useState('');
    const [filterAmount, setFilterAmount] = useState('');
    const [filterDays, setFilterDays] = useState('');

    // Review Modal State
    const [reviewModal, setReviewModal] = useState({
        isOpen: false,
        contractId: null,
        jobId: null,
        freelancerId: null,
        freelancerName: ''
    });

    // Edit Job Modal State
    const [editModal, setEditModal] = useState({
        isOpen: false,
        job: null
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };

                const { data: jobData } = await axios.get('/api/jobs');
                setJobs(jobData.filter(job => job.client?._id === user._id && job.status === 'open'));

                const { data: contractData } = await axios.get('/api/contracts', config);
                setContracts(contractData);

                const { data: proposalData } = await axios.get('/api/proposals/client', config);
                setAllProposals(proposalData);

                // Fetch unread message counts
                const { data: unreadData } = await axios.get('/api/messages/unread/counts', config);
                const countsObj = {};
                unreadData.forEach(item => {
                    countsObj[item._id] = item.count;
                });
                setUnreadCounts(countsObj);

                // Fetch profile image
                try {
                    const { data: profileData } = await axios.get('/api/profiles/me', config);
                    setProfileImage(profileData.profileImage);
                } catch (e) {
                    console.log('No profile found');
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [user._id, user.token]);

    const getUnreadCount = (id) => {
        if (!id || !unreadCounts) return 0;
        const stringId = id.toString();
        return unreadCounts[stringId] || 0;
    };

    const activeUnreadTotal = Object.entries(unreadCounts).reduce((acc, [id, count]) => {
        const contract = contracts.find(c => c._id?.toString() === id.toString());
        return (contract && contract.status === 'active') ? acc + (count || 0) : acc;
    }, 0);

    const recentUnreadTotal = Object.entries(unreadCounts).reduce((acc, [id, count]) => {
        const contract = contracts.find(c => c._id?.toString() === id.toString());
        return (contract && contract.status === 'completed') ? acc + (count || 0) : acc;
    }, 0);

    const handleJobUpdated = (updatedJob) => {
        setJobs(jobs.map(j => j._id === updatedJob._id ? updatedJob : j));
    };

    const handleDeleteJob = async (jobId) => {
        if (!window.confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) return;
        try {
            await axios.delete(`/api/jobs/${jobId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setJobs(jobs.filter(j => j._id !== jobId));
            toast.success('Job deleted successfully!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete job.');
        }
    };

    const handleViewProposals = async (job) => {
        setSelectedJob(job);
        setActiveTab('proposals');
        setFilterName('');
        setFilterAmount('');
        setFilterDays('');
        setProposalsLoading(true);
        try {
            const { data } = await axios.get(`/api/proposals/job/${job._id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setProposals(data);
        } catch (error) {
            console.error('Error fetching proposals:', error);
        } finally {
            setProposalsLoading(false);
        }
    };

    const handleHire = async (proposalId) => {
        if (!window.confirm('Are you sure you want to hire this freelancer?')) return;
        try {
            await axios.post('/api/contracts', { proposalId }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert('Freelancer hired successfully!');
            window.location.reload();
        } catch (error) {
            alert('Failed to hire freelancer.');
        }
    };

    const handleUndoHire = async (proposalId) => {
        if (!window.confirm('Are you sure you want to undo the hire? This will cancel the contract.')) return;
        try {
            await axios.delete(`/api/contracts/undo/${proposalId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            alert('Hire undone successfully!');
            window.location.reload();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to undo hire.');
        }
    };

    const handleCompleteContract = async (contractId) => {
        if (!window.confirm('Mark this project as completed? This will update the project status.')) return;
        try {
            await axios.put(`/api/contracts/${contractId}/complete`, {}, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            // Refresh contracts and unread counts
            const updatedContracts = contracts.map(c => c._id === contractId ? { ...c, status: 'completed' } : c);
            setContracts(updatedContracts);

            // Mark as read on backend automatically
            await axios.put(`/api/messages/${contractId}/read`, {}, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            // Clear local unread count for this contract
            setUnreadCounts(prev => ({ ...prev, [contractId]: 0 }));

            const contract = updatedContracts.find(c => c._id === contractId);
            setReviewModal({
                isOpen: true,
                contractId: contract._id,
                jobId: contract.job?._id,
                freelancerId: contract.freelancer?._id,
                freelancerName: contract.freelancer?.name
            });
        } catch (error) {
            alert('Failed to complete contract.');
        }
    };

    const handleMarkAllRecentSeen = async () => {
        try {
            const completedWithUnread = contracts.filter(c => c.status === 'completed' && unreadCounts[c._id.toString()] > 0);
            for (const c of completedWithUnread) {
                await axios.put(`/api/messages/${c._id}/read`, {}, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
            }
            // Update local state for all completed contracts
            const newCounts = { ...unreadCounts };
            contracts.forEach(c => {
                if (c.status === 'completed') newCounts[c._id.toString()] = 0;
            });
            setUnreadCounts(newCounts);
        } catch (error) {
            console.error('Error marking messages read:', error);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    const filteredProposals = proposals.filter(p => {
        const matchesName = p.freelancer?.name?.toLowerCase().includes(filterName.toLowerCase());
        const matchesAmount = !filterAmount || p.bidAmount <= parseFloat(filterAmount);
        const matchesDays = !filterDays || p.estimatedDays <= parseInt(filterDays);
        return matchesName && matchesAmount && matchesDays;
    });

    return (
        <div className="container-fluid px-lg-5 py-4 dashboard-page">
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center bg-white p-4 rounded-4 shadow-sm dashboard-toolbar">
                        <div>
                            <h2 className="fw-bold mb-1">Client Workspace</h2>
                            <p className="text-muted mb-0">Manage your projects, hire experts, and track milestones.</p>
                        </div>
                        <div className="dashboard-toolbar-actions">
                            <Link to="/post-job" className="btn btn-primary px-4 py-2 fw-bold rounded-pill d-flex align-items-center gap-2">
                                <FaPlus /> Post a Job
                            </Link>
                            <Link to="/freelancers" className="btn btn-outline-primary px-4 py-2 fw-bold rounded-pill d-flex align-items-center gap-2">
                                <FaSearch /> Find Talent
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {/* Sidebar Navigation */}
                <div className="col-lg-3">
                    <div className="position-sticky" style={{ top: '100px', zIndex: 10 }}>
                        <div className="card minimal-surface border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                        <div className="card-body p-0">
                            <div className="p-4 bg-primary text-white text-center">
                                <img
                                    src={profileImage || `https://ui-avatars.com/api/?name=${user.name}&background=fff&color=4f46e5`}
                                    alt="Client"
                                    className="rounded-circle shadow-sm mb-3 border border-3 border-white border-opacity-25"
                                    width="80"
                                    height="80"
                                    style={{ objectFit: 'cover' }}
                                />
                                <h5 className="fw-bold mb-0">{user.name}</h5>
                                <span className="small opacity-75">{user.email}</span>
                            </div>
                            <div className="list-group list-group-flush p-2">
                                <button
                                    className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'jobs' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                    onClick={() => setActiveTab('jobs')}
                                >
                                    <FaBriefcase /> My Job Postings
                                    <span className="badge bg-primary text-white ms-auto rounded-pill">{jobs.length}</span>
                                </button>
                                <button
                                    className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'contracts' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                    onClick={() => setActiveTab('contracts')}
                                >
                                    <div className="position-relative">
                                        <FaClock />
                                        {activeUnreadTotal > 0 && (
                                            <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-white rounded-circle"></span>
                                        )}
                                    </div>
                                    Active Contracts
                                    {activeUnreadTotal > 0 ? (
                                        <span className="badge bg-danger text-white ms-auto rounded-pill">{activeUnreadTotal} New</span>
                                    ) : (
                                        <span className="badge bg-warning text-dark ms-auto rounded-pill">{contracts.filter(c => c.status === 'active').length}</span>
                                    )}
                                </button>
                                <button
                                    className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'recent' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                    onClick={() => setActiveTab('recent')}
                                >
                                    <div className="position-relative">
                                        <FaCheckCircle />
                                        {recentUnreadTotal > 0 && (
                                            <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-white rounded-circle"></span>
                                        )}
                                    </div>
                                    Recent Contracts
                                    {recentUnreadTotal > 0 ? (
                                        <span className="badge bg-danger text-white ms-auto rounded-pill">{recentUnreadTotal} New</span>
                                    ) : (
                                        <span className="badge bg-success text-white ms-auto rounded-pill">{contracts.filter(c => c.status === 'completed').length}</span>
                                    )}
                                </button>
                                <button
                                    className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'proposals' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                    onClick={() => setActiveTab('proposals')}
                                >
                                    <div className="position-relative">
                                        <FaUsers />
                                        {allProposals.filter(p => p.status === 'pending').length > 0 && (
                                            <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-white rounded-circle"></span>
                                        )}
                                    </div>
                                    Proposals
                                    {allProposals.filter(p => p.status === 'pending').length > 0 ? (
                                        <span className="badge bg-danger text-white ms-auto rounded-pill">{allProposals.filter(p => p.status === 'pending').length} New</span>
                                    ) : (
                                        selectedJob && <span className="badge bg-info text-white ms-auto rounded-pill">Active</span>
                                    )}
                                </button>
                                <button
                                    className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'reports' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                    onClick={() => setActiveTab('reports')}
                                >
                                    <div className="position-relative">
                                        <FaChartPie />
                                    </div>
                                    Reports
                                </button>
                            </div>
                        </div>
                    </div>

                    </div>
                </div>

                {/* Main Content Area */}
                <div className="col-lg-9">
                    <div className="card minimal-surface border-0 shadow-sm rounded-4 p-4 mb-4 bg-white overflow-hidden position-relative hover-lift">
                        <div className="position-absolute top-0 start-0 w-100 h-100 bg-primary opacity-10" style={{ pointerEvents: 'none' }}></div>
                        <div className="position-relative z-1">
                            <h4 className="fw-bold mb-1">Hello, {user.name.split(' ')[0]}</h4>
                            <p className="text-muted mb-0">You have {contracts.filter(c => c.status === 'active').length} active projects running. <Link to="/freelancers" className="text-primary fw-bold">Hire more experts</Link></p>
                        </div>
                        <div className="position-absolute end-0 top-0 h-100 p-4 opacity-10 d-none d-md-block">
                            <FaHandshake size={100} className="text-primary" />
                        </div>
                    </div>

                    <div className="card minimal-surface border-0 shadow-sm rounded-4 overflow-hidden mb-4 min-vh-50">
                        <div className="card-header border-bottom p-4">
                            <div className="d-flex justify-content-between align-items-center dashboard-card-header">
                                <h5 className="fw-bold mb-0">
                                    {activeTab === 'jobs' ? 'My Job Postings' :
                                        activeTab === 'contracts' ? 'Active Contracts' :
                                            activeTab === 'recent' ? 'Recent (Completed) Contracts' :
                                                activeTab === 'reports' ? 'My Reports' :
                                                    `Proposals ${selectedJob ? `for "${selectedJob.title}"` : ''}`}
                                </h5>
                                {activeTab === 'recent' && recentUnreadTotal > 0 && (
                                    <button
                                        className="btn btn-outline-primary btn-sm fw-bold rounded-pill px-3 ms-auto me-3"
                                        onClick={handleMarkAllRecentSeen}
                                    >
                                        Mark All as Read
                                    </button>
                                )}
                                {activeTab === 'proposals' && selectedJob && (
                                    <button
                                        className="btn btn-light btn-sm fw-bold border"
                                        onClick={() => setActiveTab('jobs')}
                                    >
                                        Back to Jobs
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="card-body p-4">
                            {activeTab === 'jobs' && (
                                <div className="table-responsive">
                                    <table className="table minimal-table align-middle">
                                        <thead className="text-muted small uppercase fw-bold">
                                            <tr>
                                                <th className="border-0">Project Name</th>
                                                <th className="border-0">Post Date</th>
                                                <th className="border-0">Budget</th>
                                                <th className="border-0">Status</th>
                                                <th className="border-0 text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {jobs.length > 0 ? jobs.map(job => (
                                                <tr key={job._id}>
                                                    <td className="fw-semibold">
                                                        <div>{job.title}</div>
                                                        <div className="text-muted small">ID: {job.jobId || job._id?.slice(-6)}</div>
                                                    </td>
                                                    <td className="text-muted">{new Date(job.createdAt).toLocaleDateString()}</td>
                                                    <td className="fw-bold text-dark">₹{job.budget}</td>
                                                    <td>
                                                        <span className={`badge px-3 py-2 rounded-pill ${job.status === 'open' ? 'bg-primary-subtle text-primary' :
                                                            job.status === 'in-progress' ? 'bg-warning-subtle text-warning' :
                                                                'bg-success-subtle text-success'
                                                            }`}>
                                                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                                                        </span>
                                                    </td>
                                                    <td className="text-end">
                                                        <div className="d-flex justify-content-end gap-2 text-nowrap">
                                                            <button
                                                                onClick={() => handleViewProposals(job)}
                                                                className="btn btn-sm btn-primary fw-bold position-relative"
                                                            >
                                                                Proposals
                                                                {allProposals.filter(p => p.job?._id === job._id && p.status === 'pending').length > 0 && (
                                                                    <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-white rounded-circle"></span>
                                                                )}
                                                            </button>
                                                            {job.status === 'open' && (
                                                                <button
                                                                    onClick={() => setEditModal({ isOpen: true, job })}
                                                                    className="btn btn-sm btn-outline-warning"
                                                                >
                                                                    <FaEdit />
                                                                </button>
                                                            )}
                                                            {job.status === 'open' && (
                                                                <button
                                                                    onClick={() => handleDeleteJob(job._id)}
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    title="Delete job"
                                                                >
                                                                    <FaTrash />
                                                                </button>
                                                            )}
                                                            <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-light border fw-bold">Details</Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-5">
                                                        <div className="p-4 bg-light rounded-4 d-inline-block">
                                                            <FaBriefcase size={40} className="text-muted mb-3 opacity-25" />
                                                            <p className="text-muted mb-3">You haven't posted any jobs yet.</p>
                                                            <Link to="/post-job" className="btn btn-primary btn-sm px-4 fw-bold">Post Your First Job</Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {(activeTab === 'contracts' || activeTab === 'recent') && (
                                <div className="contracts-view">
                                    {(() => {
                                        const filteredContracts = contracts.filter(c => activeTab === 'contracts' ? c.status === 'active' : c.status === 'completed');
                                        return filteredContracts.length > 0 ? (
                                            <div className="row g-4">
                                                {filteredContracts.map(contract => (
                                                    <div className="col-md-6" key={contract._id}>
                                                        <div className="card border shadow-sm p-4 rounded-4 h-100 bg-white shadow-hover transition-all">
                                                            <div className="d-flex justify-content-between align-items-start mb-3">
                                                                <div className="flex-grow-1">
                                                                    <div className="d-flex align-items-center gap-2 mb-2">
                                                                        <span className={`badge px-3 py-2 rounded-pill ${contract.status === 'active' ? 'bg-warning-subtle text-warning fw-bold' : 'bg-success-subtle text-success fw-bold'}`}>
                                                                            {contract.status.toUpperCase()}
                                                                        </span>
                                                                        {contract.paymentStatus === 'paid' && <span className="badge bg-success-subtle text-success rounded-pill px-2 py-1 small">PAID</span>}
                                                                    </div>
                                                                    <h6 className="fw-bold mb-1 text-dark line-clamp-1">{contract.job?.title}</h6>
                                                                    <div className="d-flex align-items-center gap-2 mt-2 pt-2 border-top">
                                                                        <img
                                                                            src={contract.freelancer?.profileImage || `https://ui-avatars.com/api/?name=${contract.freelancer?.name}&background=f1f5f9&color=475569`}
                                                                            alt="Freelancer"
                                                                            className="rounded-circle border"
                                                                            width="24"
                                                                            height="24"
                                                                            style={{ objectFit: 'cover' }}
                                                                        />
                                                                        <p className="text-muted small mb-0">Hired: <span className="text-primary fw-bold">{contract.freelancer?.name}</span></p>
                                                                    </div>
                                                                </div>
                                                                <h5 className="fw-bold text-dark ms-2">₹{contract.amount}</h5>
                                                            </div>

                                                            {contract.submittedWork && (
                                                                <div className="bg-success-subtle p-2 rounded-3 mb-3 border border-success-subtle d-flex align-items-center justify-content-between">
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <FaCheckCircle className="text-success" />
                                                                        <div>
                                                                            <div className="fw-bold text-success small">WORK SUBMITTED</div>
                                                                            <div className="text-muted" style={{ fontSize: '10px' }}>
                                                                                On {contract.submittedAt ? new Date(contract.submittedAt).toLocaleDateString('en-GB') : 'Recently'}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <a href={contract.submittedWork} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-success py-1 px-3 rounded-pill fw-bold" style={{ fontSize: '11px' }}>View Work</a>
                                                                </div>
                                                            )}

                                                            <div className="progress mb-4 bg-light" style={{ height: '10px', borderRadius: '5px' }}>
                                                                <div
                                                                    className={`progress-bar ${contract.status === 'active' ? 'bg-primary progress-bar-striped progress-bar-animated' : 'bg-success'}`}
                                                                    style={{ width: `${contract.progress || 0}%`, borderRadius: '5px' }}
                                                                ></div>
                                                            </div>

                                                            <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-auto dashboard-card-header">
                                                                <div className="small fw-bold text-muted">
                                                                    Progress: <span className="text-primary">{contract.progress || 0}%</span>
                                                                </div>
                                                                <div className="responsive-action-group">
                                                                    {contract.status === 'active' ? (
                                                                        <div className="d-flex gap-2">
                                                                            <button
                                                                                className="btn btn-success btn-sm fw-bold px-3 shadow-sm rounded-pill"
                                                                                onClick={() => handleCompleteContract(contract._id)}
                                                                            >
                                                                                Complete
                                                                            </button>
                                                                            {contract.progress === 0 && (
                                                                                <button
                                                                                    className="btn btn-outline-danger btn-sm fw-bold rounded-pill"
                                                                                    onClick={() => handleUndoHire(contract.proposal?._id || contract.proposal)}
                                                                                    title="Undo hire"
                                                                                >
                                                                                    Undo
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <button
                                                                            className="btn btn-outline-warning btn-sm fw-bold px-3 d-flex align-items-center gap-1 shadow-sm rounded-pill"
                                                                            onClick={() => setReviewModal({
                                                                                isOpen: true,
                                                                                contractId: contract._id,
                                                                                jobId: contract.job?._id,
                                                                                freelancerId: contract.freelancer?._id,
                                                                                freelancerName: contract.freelancer?.name
                                                                            })}
                                                                        >
                                                                            <FaStar /> Rate
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        className="btn btn-light btn-sm border fw-bold d-flex align-items-center gap-1 position-relative shadow-sm rounded-pill transition-all hover-scale"
                                                                        onClick={() => {
                                                                            setSelectedContract(contract);
                                                                            setShowChat(true);
                                                                            setUnreadCounts(prev => ({ ...prev, [contract._id.toString()]: 0 }));
                                                                        }}
                                                                    >
                                                                        <FaComments /> Chat
                                                                        {getUnreadCount(contract._id) > 0 && (
                                                                            <span className="position-absolute top-0 start-100 translate-middle p-2 bg-danger border border-white rounded-circle shadow-sm animate__animated animate__pulse animate__infinite" style={{ zIndex: 10 }}></span>
                                                                        )}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-5">
                                                <div className="p-5 bg-light rounded-4 d-inline-block border-2 border-dashed">
                                                    <FaClock size={48} className="text-muted mb-3 opacity-25" />
                                                    <p className="text-muted mb-3">No {activeTab === 'contracts' ? 'active' : 'recent'} contracts found.</p>
                                                    {activeTab === 'contracts' && <Link to="/freelancers" className="btn btn-primary btn-sm fw-bold px-4 rounded-pill">Find Freelancers</Link>}
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            )}

                            {activeTab === 'proposals' && (
                                <div className="proposals-view">
                                    {proposalsLoading ? (
                                        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                                    ) : (
                                        <>
                                            <div className="minimal-surface minimal-surface-muted p-3 rounded-4 mb-4">
                                                <div className="row g-3">
                                                    <div className="col-md-4">
                                                        <input
                                                            type="text"
                                                            className="form-control form-control-sm border-0 shadow-sm"
                                                            placeholder="Search by name..."
                                                            value={filterName}
                                                            onChange={(e) => setFilterName(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="col-md-3">
                                                        <input
                                                            type="number"
                                                            className="form-control form-control-sm border-0 shadow-sm"
                                                            placeholder="Max budget..."
                                                            value={filterAmount}
                                                            onChange={(e) => setFilterAmount(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="col-md-3">
                                                        <input
                                                            type="number"
                                                            className="form-control form-control-sm border-0 shadow-sm"
                                                            placeholder="Max days..."
                                                            value={filterDays}
                                                            onChange={(e) => setFilterDays(e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="col-md-2">
                                                        <button
                                                            className="btn btn-sm btn-outline-danger w-100 fw-bold border-0"
                                                            onClick={() => { setFilterName(''); setFilterAmount(''); setFilterDays(''); }}
                                                        >Reset</button>
                                                    </div>
                                                </div>
                                            </div>

                                            {filteredProposals.length > 0 ? (
                                                <div className="row g-4">
                                                    {filteredProposals.map(proposal => (
                                                        <div className="col-md-6" key={proposal._id}>
                                                            <div className="card minimal-surface border shadow-sm p-4 rounded-4 h-100 bg-white">
                                                                <div className="d-flex align-items-center gap-3 mb-3">
                                                                    <img
                                                                        src={proposal.freelancer?.profileImage || `https://ui-avatars.com/api/?name=${proposal.freelancer?.name}&background=f3f4f6&color=4b5563`}
                                                                        alt="Freelancer"
                                                                        className="rounded-circle shadow-sm border"
                                                                        width="54"
                                                                        height="54"
                                                                        style={{ objectFit: 'cover' }}
                                                                    />
                                                                    <div className="flex-grow-1">
                                                                        <h6 className="fw-bold mb-0">{proposal.freelancer?.name}</h6>
                                                                        <div className="text-warning small"><FaStar /><FaStar /><FaStar /><FaStar /><FaStar /></div>
                                                                    </div>
                                                                    <h5 className="fw-bold text-success">₹{proposal.bidAmount}</h5>
                                                                </div>
                                                                <div className="mb-4 bg-light p-3 rounded-3 flex-grow-1">
                                                                    <p className="text-dark small mb-0 fw-medium line-clamp-3">{proposal.coverLetter}</p>
                                                                </div>
                                                                <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                                                                    <span className="small text-muted"><FaClock className="me-1" /> {proposal.estimatedDays} days</span>
                                                                    <div className="responsive-action-group">
                                                                        <Link to={`/profile/${proposal.freelancer?._id}`} className="btn btn-sm btn-light border fw-bold px-3 rounded-pill">Profile</Link>
                                                                        <button
                                                                            className="btn btn-sm btn-primary fw-bold px-4 shadow-sm rounded-pill"
                                                                            onClick={() => handleHire(proposal._id)}
                                                                        >Hire</button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-5">
                                                    <p className="text-muted mb-0">No proposals match your filters.</p>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}

                            {activeTab === 'reports' && (
                                <ClientReports />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <EditJobModal
                isOpen={editModal.isOpen}
                onClose={() => setEditModal({ isOpen: false, job: null })}
                job={editModal.job}
                token={user.token}
                onJobUpdated={handleJobUpdated}
            />

            <ReviewModal
                isOpen={reviewModal.isOpen}
                onClose={() => setReviewModal({ ...reviewModal, isOpen: false })}
                jobId={reviewModal.jobId}
                freelancerId={reviewModal.freelancerId}
                freelancerName={reviewModal.freelancerName}
                token={user.token}
                onReviewSubmitted={() => window.location.reload()}
            />

            {showChat && selectedContract && (
                <ChatModal
                    contract={selectedContract}
                    onClose={() => {
                        setShowChat(false);
                        setSelectedContract(null);
                    }}
                />
            )}
        </div>
    );
};

export default ClientDashboard;
