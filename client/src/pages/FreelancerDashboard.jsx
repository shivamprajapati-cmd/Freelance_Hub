import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FaLaptopCode, FaHandshake, FaChartLine, FaSearch, FaCheckCircle, FaComments, FaClock, FaStar, FaPlus, FaTasks, FaChartPie } from 'react-icons/fa';
import ChatModal from '../components/ChatModal';
import FreelancerReports from '../components/reports/FreelancerReports';

const FreelancerDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [proposals, setProposals] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview'); // overview, projects, proposals, gigs
    const [activeProjectFilter, setActiveProjectFilter] = useState('active'); // active, completed
    const [updatingProgress, setUpdatingProgress] = useState(null);
    const [submittingWork, setSubmittingWork] = useState(null);
    const [selectedContract, setSelectedContract] = useState(null);
    const [showChat, setShowChat] = useState(false);
    const [unreadCounts, setUnreadCounts] = useState({});
    const [profileImage, setProfileImage] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data: proposalData } = await axios.get('/api/proposals/me', config);
                setProposals(proposalData);
                const { data: contractData } = await axios.get('/api/contracts', config);
                setContracts(contractData);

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
        fetchData();
    }, [user.token]);

    const getUnreadCount = (id) => {
        if (!id || !unreadCounts) return 0;
        const stringId = id.toString();
        return unreadCounts[stringId] || 0;
    };

    const activeUnreadTotal = Object.entries(unreadCounts).reduce((acc, [id, count]) => {
        const contract = contracts.find(c => c._id?.toString() === id.toString());
        return (contract && contract.status === 'active') ? acc + (count || 0) : acc;
    }, 0);

    const completedUnreadTotal = Object.entries(unreadCounts).reduce((acc, [id, count]) => {
        const contract = contracts.find(c => c._id?.toString() === id.toString());
        return (contract && contract.status === 'completed') ? acc + (count || 0) : acc;
    }, 0);

    const handleUpdateProgress = async (contractId, newProgress) => {
        setUpdatingProgress(contractId);
        try {
            await axios.put(`/api/contracts/${contractId}/progress`, { progress: newProgress }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setContracts(contracts.map(c => c._id === contractId ? { ...c, progress: newProgress } : c));
        } catch (error) {
            alert('Failed to update progress.');
        } finally {
            setUpdatingProgress(null);
        }
    };

    const handleSubmitWork = async (contractId) => {
        const link = window.prompt('Please enter the URL link to your completed work (GitHub, Google Drive, etc.):');
        if (!link) return;

        setSubmittingWork(contractId);
        try {
            await axios.put(`/api/contracts/${contractId}/submit`, { workLink: link }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setContracts(contracts.map(c => c._id === contractId ? { ...c, progress: 100, submittedWork: link, submittedAt: new Date().toISOString() } : c));
            alert('Work submitted successfully! Your client has been notified.');
        } catch (error) {
            alert('Failed to submit work.');
        } finally {
            setSubmittingWork(null);
        }
    };

    const handleWithdrawProposal = async (proposalId) => {
        if (!window.confirm('Are you sure you want to withdraw this proposal?')) return;
        try {
            await axios.delete(`/api/proposals/${proposalId}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setProposals(proposals.filter(p => p._id !== proposalId));
            alert('Proposal withdrawn successfully.');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to withdraw proposal.');
        }
    };

    const handleMarkAllCompletedSeen = async () => {
        try {
            const completedWithUnread = contracts.filter(c => c.status === 'completed' && unreadCounts[c._id.toString()] > 0);
            for (const c of completedWithUnread) {
                await axios.put(`/api/messages/${c._id}/read`, {}, {
                    headers: { Authorization: `Bearer ${user.token}` }
                });
            }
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

    const totalEarnings = contracts.reduce((acc, curr) => curr.status === 'completed' || curr.paymentStatus === 'paid' ? acc + curr.amount : acc, 0);
    const activeProjectsCount = contracts.filter(c => c.status === 'active').length;
    const pendingProposalsCount = proposals.filter(p => p.status === 'pending').length;
    const pendingContractResponsesCount = contracts.filter(c => c.status === 'active' && c.submittedWork).length;
    const totalUnreadMessages = Object.values(unreadCounts).reduce((acc, curr) => acc + (curr || 0), 0);

    return (
        <div className="container-fluid px-lg-5 py-4 dashboard-page">
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center bg-white p-4 rounded-4 shadow-sm border dashboard-toolbar">
                        <div>
                            <h2 className="fw-bold mb-1">Freelancer Hub</h2>
                            <p className="text-muted mb-0">Track your current projects, proposals, and growing earnings.</p>
                        </div>
                        <div className="dashboard-toolbar-actions">
                            <Link to="/jobs" className="btn btn-primary px-4 py-2 fw-bold rounded-pill d-flex align-items-center gap-2">
                                <FaSearch /> Find Projects
                            </Link>
                            <Link to="/manage-gigs" className="btn btn-outline-primary px-4 py-2 fw-bold rounded-pill d-flex align-items-center gap-2">
                                <FaPlus /> Create Gig
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {/* Sidebar Navigation */}
                <div className="col-lg-3">
                    <div className="position-sticky" style={{ top: '100px', zIndex: 10 }}>
                        <div className="card minimal-surface border-0 shadow-sm rounded-4 overflow-hidden mb-4 border">
                            <div className="card-body p-0">
                                <div className="p-4 bg-dark text-white text-center" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
                                    <img
                                        src={profileImage || `https://ui-avatars.com/api/?name=${user.name}&background=4f46e5&color=fff`}
                                        alt="Freelancer"
                                        className="rounded-circle shadow-sm mb-3 border border-3 border-white border-opacity-25"
                                        width="80"
                                        height="80"
                                        style={{ objectFit: 'cover' }}
                                    />
                                    <h5 className="fw-bold mb-0">{user.name}</h5>
                                    <div className="d-flex justify-content-center gap-1 mt-1">
                                        <FaStar className="text-warning small" />
                                        <FaStar className="text-warning small" />
                                        <FaStar className="text-warning small" />
                                        <FaStar className="text-warning small" />
                                        <FaStar className="text-warning small" />
                                        <span className="small opacity-75 ms-1">5.0</span>
                                    </div>
                                </div>
                                <div className="list-group list-group-flush p-2">
                                    <button
                                        className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'overview' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                        onClick={() => setActiveTab('overview')}
                                    >
                                        <FaChartLine /> Overview
                                    </button>
                                    <button
                                        className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'projects' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                        onClick={() => setActiveTab('projects')}
                                    >
                                        <div className="position-relative">
                                            <FaTasks />
                                            {(activeUnreadTotal > 0 || completedUnreadTotal > 0) && (
                                                <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-white rounded-circle"></span>
                                            )}
                                        </div>
                                        My projects
                                        {(activeUnreadTotal + completedUnreadTotal) > 0 ? (
                                            <span className="badge bg-danger ms-auto rounded-pill">{(activeUnreadTotal + completedUnreadTotal)} New</span>
                                        ) : (
                                            <span className="badge bg-primary ms-auto rounded-pill">{contracts.length}</span>
                                        )}
                                    </button>
                                    <button
                                        className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'proposals' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                        onClick={() => setActiveTab('proposals')}
                                    >
                                        <div className="position-relative">
                                            <FaHandshake />
                                            {pendingProposalsCount > 0 && (
                                                <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle"></span>
                                            )}
                                        </div>
                                        Proposals
                                        {pendingProposalsCount > 0 ? (
                                            <span className="badge bg-danger text-white ms-auto rounded-pill">{pendingProposalsCount} Pending</span>
                                        ) : (
                                            <span className="badge bg-info text-white ms-auto rounded-pill">{proposals.length}</span>
                                        )}
                                    </button>
                                    <button
                                        className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'gigs' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                        onClick={() => navigate('/manage-gigs')}
                                    >
                                        <FaLaptopCode /> My Gigs
                                    </button>
                                    <button
                                        className={`list-group-item list-group-item-action border-0 rounded-3 mb-1 d-flex align-items-center gap-3 py-3 ${activeTab === 'reports' ? 'active bg-primary-subtle text-primary fw-bold' : 'text-muted'}`}
                                        onClick={() => setActiveTab('reports')}
                                    >
                                        <FaChartPie /> My Reports
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Main Content Area */}
                <div className="col-lg-9">
                    {activeTab === 'overview' && (
                        <div className="overview-section animate__animated animate__fadeIn">
                            <div className="row g-4 mb-4">
                                <div className="col-md-4">
                                    <div className="card minimal-surface minimal-stat-card border-0 shadow-sm rounded-4 p-4 bg-white border-start border-4 border-primary hover-lift">
                                        <h6 className="text-muted small fw-bold">ACTIVE PROJECTS</h6>
                                        <h3 className="fw-bold mb-0">{activeProjectsCount}</h3>
                                        <p className="text-muted small mt-2 mb-0">Total current workload</p>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="card minimal-surface minimal-stat-card border-0 shadow-sm rounded-4 p-4 bg-white border-start border-4 border-success hover-lift">
                                        <h6 className="text-muted small fw-bold">TOTAL EARNED</h6>
                                        <h3 className="fw-bold mb-0">₹{totalEarnings}</h3>
                                        <p className="text-muted small mt-2 mb-0">Across all completed jobs</p>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="card minimal-surface minimal-stat-card border-0 shadow-sm rounded-4 p-4 bg-white border-start border-4 border-info hover-lift">
                                        <h6 className="text-muted small fw-bold">PROPOSALS SENT</h6>
                                        <h3 className="fw-bold mb-0">{proposals.length}</h3>
                                        <p className="text-muted small mt-2 mb-0">Pending response: {proposals.filter(p => p.status === 'pending').length}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4">
                                <div className="card-header p-4 border-bottom">
                                    <div className="d-flex justify-content-between align-items-center dashboard-card-header">
                                        <h5 className="fw-bold mb-0">Ongoing Projects</h5>
                                        <button className="btn btn-link btn-sm fw-bold text-decoration-none" onClick={() => setActiveTab('projects')}>View All Tasks</button>
                                    </div>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table minimal-table hover align-middle mb-0">
                                            <thead>
                                                <tr className="bg-light">
                                                    <th className="px-4 py-3 border-0">Project</th>
                                                    <th className="py-3 border-0">Progress</th>
                                                    <th className="py-3 border-0">Deadline</th>
                                                    <th className="px-4 py-3 border-0 text-end">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {contracts.filter(c => c.status === 'active').length > 0 ? (
                                                    contracts.filter(c => c.status === 'active').slice(0, 5).map(contract => (
                                                        <tr key={contract._id}>
                                                            <td className="px-4">
                                                                <div className="fw-bold text-dark">{contract.job?.title}</div>
                                                                <div className="text-muted small">ID: {contract.job?.jobId || contract.job?._id?.slice(-6)} • Client: {contract.client?.name}</div>
                                                            </td>
                                                            <td style={{ width: '250px' }}>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <div className="progress flex-grow-1 bg-light" style={{ height: '6px', borderRadius: '3px' }}>
                                                                        <div className="progress-bar bg-primary" style={{ width: `${contract.progress || 0}%` }}></div>
                                                                    </div>
                                                                    <span className="small fw-bold">{contract.progress || 0}%</span>
                                                                </div>
                                                            </td>
                                                            <td className="text-muted small">Apr 15, 2026</td>
                                                            <td className="px-4 text-end">
                                                                <div className="d-flex align-items-center justify-content-end gap-2">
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
                                                                    {contract.submittedWork ? (
                                                                        <div className="text-end">
                                                                            <span className="badge bg-success-subtle text-success py-1 px-3 rounded-pill fw-bold small d-block mb-1">Handoff Sent</span>
                                                                            <div className="text-muted" style={{ fontSize: '10px' }}>
                                                                                {contract.submittedAt ? new Date(contract.submittedAt).toLocaleDateString('en-GB') : 'Just now'}
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <button className="btn btn-sm btn-light border fw-bold rounded-pill" onClick={() => setActiveTab('projects')}>Update</button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="4" className="text-center py-5 text-muted">
                                                            No active projects. <Link to="/jobs" className="text-primary fw-bold">Find work</Link>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4">
                                <div className="card-header p-4 border-bottom">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h5 className="fw-bold mb-0">Recent Completed Projects</h5>
                                        <button className="btn btn-link btn-sm fw-bold text-decoration-none" onClick={() => { setActiveTab('projects'); setActiveProjectFilter('completed'); }}>View All</button>
                                    </div>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table minimal-table hover align-middle mb-0">
                                            <thead>
                                                <tr className="bg-light">
                                                    <th className="px-4 py-3 border-0">Project</th>
                                                    <th className="py-3 border-0">Earnings</th>
                                                    <th className="py-3 border-0">Status</th>
                                                    <th className="py-3 border-0">Date</th>
                                                    <th className="px-4 py-3 border-0 text-end">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {contracts.filter(c => c.status === 'completed').length > 0 ? (
                                                    contracts.filter(c => c.status === 'completed')
                                                        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
                                                        .slice(0, 5)
                                                        .map(contract => (
                                                            <tr key={contract._id}>
                                                                <td className="px-4">
                                                                    <div className="fw-bold text-dark">{contract.job?.title}</div>
                                                                    <div className="d-flex align-items-center gap-2 mt-1">
                                                                        <img
                                                                            src={contract.client?.profileImage || `https://ui-avatars.com/api/?name=${contract.client?.name}&background=f1f5f9&color=475569`}
                                                                            alt="Client"
                                                                            className="rounded-circle border"
                                                                            width="20"
                                                                            height="20"
                                                                            style={{ objectFit: 'cover' }}
                                                                        />
                                                                        <div className="text-muted small">Client: {contract.client?.name}</div>
                                                                    </div>
                                                                </td>
                                                                <td className="fw-bold text-success">₹{contract.amount}</td>
                                                                <td>
                                                                    <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1">Completed</span>
                                                                </td>
                                                                <td className="text-muted small">
                                                                    {contract.submittedAt ? new Date(contract.submittedAt).toLocaleDateString('en-GB') :
                                                                        contract.updatedAt ? new Date(contract.updatedAt).toLocaleDateString('en-GB') :
                                                                            new Date(contract.startDate || Date.now()).toLocaleDateString('en-GB')}
                                                                </td>
                                                                <td className="px-4 text-end">
                                                                    <button
                                                                        className="btn btn-sm btn-light border d-flex align-items-center gap-1 position-relative rounded-pill px-3 fw-bold ms-auto"
                                                                        onClick={() => {
                                                                            setSelectedContract(contract);
                                                                            setShowChat(true);
                                                                            setUnreadCounts({ ...unreadCounts, [contract._id]: 0 });
                                                                        }}
                                                                    >
                                                                        <FaComments /> Chat
                                                                        {unreadCounts[contract._id] > 0 && (
                                                                            <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-white rounded-circle" style={{ width: '10px', height: '10px' }}></span>
                                                                        )}
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="5" className="text-center py-5 text-muted">
                                                            No completed projects yet.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'projects' && (
                        <div className="projects-section animate__animated animate__fadeIn">
                            <div className="card minimal-surface border-0 shadow-sm rounded-4 overflow-hidden mb-4 border">
                                <div className="card-header p-0 border-bottom">
                                    <ul className="nav nav-tabs border-0 px-4 pt-3 dashboard-tabs">
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link border-0 px-4 py-3 fw-semibold position-relative ${activeProjectFilter === 'active' ? 'active border-bottom border-primary text-primary' : 'text-muted'}`}
                                                onClick={() => setActiveProjectFilter('active')}
                                            >
                                                Active (In Progress)
                                                {activeUnreadTotal > 0 && <span className="badge rounded-pill bg-danger ms-2" style={{ fontSize: '0.6rem' }}>{activeUnreadTotal}</span>}
                                            </button>
                                        </li>
                                        <li className="nav-item">
                                            <button
                                                className={`nav-link border-0 px-4 py-3 fw-semibold position-relative ${activeProjectFilter === 'completed' ? 'active border-bottom border-primary text-primary' : 'text-muted'}`}
                                                onClick={() => setActiveProjectFilter('completed')}
                                            >
                                                Completed / Past
                                                {completedUnreadTotal > 0 && <span className="badge rounded-pill bg-danger ms-2" style={{ fontSize: '0.6rem' }}>{completedUnreadTotal}</span>}
                                            </button>
                                        </li>
                                    </ul>
                                    {activeProjectFilter === 'completed' && completedUnreadTotal > 0 && (
                                        <div className="px-4 pt-2">
                                            <button className="btn btn-sm btn-link text-decoration-none p-0 text-muted" onClick={handleMarkAllCompletedSeen}>
                                                Mark all completed notifications as read
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table minimal-table align-middle mb-0">
                                            <thead>
                                                <tr className="bg-light">
                                                    <th className="px-4 py-3 border-0">Project Details</th>
                                                    <th className="py-3 border-0">Progress Status</th>
                                                    <th className="py-3 border-0">Payment</th>
                                                    <th className="px-4 py-3 border-0 text-end">Management</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {(() => {
                                                    const filtered = contracts.filter(c => c.status === activeProjectFilter);
                                                    return filtered.length > 0 ? filtered.map(contract => (
                                                        <tr key={contract._id}>
                                                            <td className="px-4 py-3">
                                                                <div className="fw-bold text-dark">{contract.job?.title}</div>
                                                                <div className="d-flex align-items-center gap-2 mt-1">
                                                                    <img
                                                                        src={contract.client?.profileImage || `https://ui-avatars.com/api/?name=${contract.client?.name}&background=f1f5f9&color=475569`}
                                                                        alt="Client"
                                                                        className="rounded-circle border"
                                                                        width="20"
                                                                        height="20"
                                                                        style={{ objectFit: 'cover' }}
                                                                    />
                                                                    <div className="text-muted small">Client: <span className="text-primary">{contract.client?.name}</span></div>
                                                                </div>
                                                                <div className="text-muted small mt-1 fw-bold">Budget: ₹{contract.amount}</div>
                                                            </td>
                                                            <td style={{ minWidth: '200px' }}>
                                                                <div className="d-flex align-items-center gap-2 mb-1">
                                                                    <input
                                                                        type="range"
                                                                        className="form-range flex-grow-1"
                                                                        min="0"
                                                                        max="100"
                                                                        step="5"
                                                                        value={contract.progress || 0}
                                                                        onChange={(e) => handleUpdateProgress(contract._id, parseInt(e.target.value))}
                                                                        disabled={contract.status !== 'active' || updatingProgress === contract._id}
                                                                    />
                                                                    <span className="badge bg-primary rounded-pill">{contract.progress || 0}%</span>
                                                                </div>
                                                                <div className="text-muted small" style={{ fontSize: '10px' }}>Slide to update progress</div>
                                                            </td>
                                                            <td>
                                                                <span className={`badge px-3 py-2 rounded-pill ${contract.paymentStatus === 'paid' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                                                    {contract.paymentStatus.toUpperCase()}
                                                                </span>
                                                            </td>
                                                            <td className="px-4 text-end">
                                                                <div className="responsive-action-group justify-content-end">
                                                                    {contract.status === 'active' && (
                                                                        contract.submittedWork ? (
                                                                            <div className="text-end">
                                                                                <span className="badge bg-success-subtle text-success py-2 px-3 rounded-pill fw-bold d-block mb-1">Handoff Sent</span>
                                                                                <div className="text-muted small">
                                                                                    Submitted: {contract.submittedAt ? new Date(contract.submittedAt).toLocaleDateString('en-GB') : 'Recently'}
                                                                                </div>
                                                                            </div>
                                                                        ) : (
                                                                            <button
                                                                                className="btn btn-sm btn-success fw-bold px-3 rounded-pill shadow-sm"
                                                                                onClick={() => handleSubmitWork(contract._id)}
                                                                                disabled={submittingWork === contract._id}
                                                                            >
                                                                                {submittingWork === contract._id ? 'Sending...' : 'Deliver Work'}
                                                                            </button>
                                                                        )
                                                                    )}
                                                                    <button
                                                                        className="btn btn-sm btn-light border d-flex align-items-center gap-1 position-relative rounded-pill px-3 fw-bold transition-all hover-scale"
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
                                                            </td>
                                                        </tr>
                                                    )) : (
                                                        <tr>
                                                            <td colSpan="4" className="text-center py-5 text-muted">No {activeProjectFilter} projects found.</td>
                                                        </tr>
                                                    );
                                                })()}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'proposals' && (
                        <div className="proposals-section animate__animated animate__fadeIn">
                            <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 border">
                                <div className="card-header p-4 border-bottom">
                                    <h5 className="fw-bold mb-0">My Submitted Proposals</h5>
                                </div>
                                <div className="card-body p-0">
                                    <div className="table-responsive">
                                        <table className="table minimal-table table-hover align-middle mb-0">
                                            <thead>
                                                <tr className="bg-light">
                                                    <th className="px-4 py-3 border-0">Job Title</th>
                                                    <th className="py-3 border-0">My Bid</th>
                                                    <th className="py-3 border-0">Client Response</th>
                                                    <th className="px-4 py-3 border-0 text-end">Management</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {proposals.length > 0 ? proposals.map(proposal => (
                                                    <tr key={proposal._id}>
                                                        <td className="px-4 py-3 fw-semibold text-dark">{proposal.job?.title}</td>
                                                        <td className="fw-bold text-dark">₹{proposal.bidAmount}</td>
                                                        <td>
                                                            <span className={`badge px-3 py-2 rounded-pill ${proposal.status === 'accepted' ? 'bg-success-subtle text-success' :
                                                                proposal.status === 'rejected' ? 'bg-danger-subtle text-danger' :
                                                                    'bg-warning-subtle text-warning fw-bold'
                                                                }`}>
                                                                {proposal.status === 'pending' ? (
                                                                    <span className="d-flex align-items-center gap-1">
                                                                        <span className="spinner-grow spinner-grow-sm" role="status"></span>
                                                                        WAITING FOR CLIENT
                                                                    </span>
                                                                ) : proposal.status.toUpperCase()}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 text-end">
                                                            {proposal.status === 'pending' ? (
                                                                <div className="responsive-action-group justify-content-end">
                                                                    <button
                                                                        onClick={() => navigate(`/jobs/${proposal.job?._id}`)}
                                                                        className="btn btn-sm btn-outline-warning fw-bold px-3 rounded-pill"
                                                                    >Edit Bid</button>
                                                                    <button
                                                                        onClick={() => handleWithdrawProposal(proposal._id)}
                                                                        className="btn btn-sm btn-outline-danger fw-bold px-3 rounded-pill"
                                                                    >Retract</button>
                                                                </div>
                                                            ) : (
                                                                <span className="text-muted small fw-bold">Decided on {new Date(proposal.createdAt).toLocaleDateString()}</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                )) : (
                                                    <tr><td colSpan="4" className="text-center py-5 text-muted">You haven't sent any proposals yet.</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'reports' && (
                        <FreelancerReports />
                    )}
                </div>
            </div>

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

export default FreelancerDashboard;
