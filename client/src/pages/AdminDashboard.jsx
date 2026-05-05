import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaSave, FaImage, FaTrash, FaPlus, FaUsers, FaCheckCircle, FaExclamationTriangle, FaList, FaHome, FaSignOutAlt, FaCheck, FaTimes, FaTag, FaEdit, FaBan, FaEye, FaUpload, FaSearch, FaUser, FaChartPie, FaBriefcase, FaHandshake } from 'react-icons/fa';
import { toast } from 'sonner';
import AdminReports from '../components/reports/AdminReports';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('hero');
    const [loading, setLoading] = useState(true);

    // Data states
    const [homeContent, setHomeContent] = useState({ heroTitle: '', heroSubtitle: '', heroImages: [], activeHeroImage: '' });
    const [users, setUsers] = useState([]);
    const [profiles, setProfiles] = useState([]);
    const [gigs, setGigs] = useState([]);
    const [categories, setCategories] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [contracts, setContracts] = useState([]);

    // UI states
    const [saving, setSaving] = useState(false);
    const [editingGig, setEditingGig] = useState(null);
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });

    // Filtering/Sorting states
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('newest');

    useEffect(() => {
        fetchData();
        // Reset filters when switching tabs
        setSearchTerm('');
        setFilterRole('all');
        setFilterStatus('all');
        setSortBy('newest');
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            if (activeTab === 'hero') {
                const { data } = await axios.get('/api/home-content');
                setHomeContent(data);
            } else if (activeTab === 'users') {
                const { data } = await axios.get('/api/admin/users', config);
                setUsers(data);
            } else if (activeTab === 'verification') {
                const { data } = await axios.get('/api/admin/profiles', config);
                setProfiles(data);
            } else if (activeTab === 'gigs') {
                const { data } = await axios.get('/api/admin/gigs', config);
                setGigs(data);
            } else if (activeTab === 'categories') {
                const { data } = await axios.get('/api/admin/categories', config);
                setCategories(data);
            } else if (activeTab === 'complaints') {
                const { data } = await axios.get('/api/admin/complaints', config);
                setComplaints(data);
            } else if (activeTab === 'jobs') {
                const { data } = await axios.get('/api/admin/jobs', config);
                setJobs(data);
            } else if (activeTab === 'contracts') {
                const { data } = await axios.get('/api/admin/contracts', config);
                setContracts(data);
            }
        } catch (error) {
            console.error(`Error fetching ${activeTab}:`, error);
        } finally {
            setLoading(false);
        }
    };

    // Hero handlers
    const handleHomeSave = async () => {
        setSaving(true);
        try {
            await axios.put('/api/home-content', homeContent, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            toast.success('Home content updated!');
        } catch (error) {
            toast.error('Update failed');
        } finally {
            setSaving(false);
        }
    };

    const handleHeroUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        setSaving(true);
        try {
            const { data } = await axios.post('/api/home-content/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${user.token}`
                }
            });

            // Update local state with new image and set it as active
            const updatedContent = {
                ...homeContent,
                heroImages: [...homeContent.heroImages, data.url],
                activeHeroImage: data.url
            };
            setHomeContent(updatedContent);

            // Automatically save to backend
            await axios.put('/api/home-content', updatedContent, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            toast.success('Hero background updated successfully!');
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Update failed');
        } finally {
            setSaving(false);
        }
    };

    // User handlers
    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await axios.delete(`/api/admin/users/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
            setUsers(users.filter(u => u._id !== id));
            toast.success('User deleted successfully!');
        } catch (error) { toast.error('Delete failed'); }
    };

    // Profile handlers
    const toggleVerification = async (id, isVerified) => {
        try {
            await axios.put(`/api/admin/profiles/${id}/verify`, { isVerified }, { headers: { Authorization: `Bearer ${user.token}` } });
            setProfiles(profiles.map(p => p._id === id ? { ...p, isVerified } : p));
            toast.success(`Profile ${isVerified ? 'verified' : 'unverified'} successfully!`);
        } catch (error) { toast.error('Action failed'); }
    };

    // Category handlers
    const addCategory = async () => {
        try {
            const { data } = await axios.post('/api/admin/categories', newCategory, { headers: { Authorization: `Bearer ${user.token}` } });
            setCategories([...categories, data]);
            setNewCategory({ name: '', description: '' });
            toast.success('Category added successfully!');
        } catch (error) { toast.error('Failed to add category'); }
    };

    const deleteCategory = async (id) => {
        try {
            await axios.delete(`/api/admin/categories/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
            setCategories(categories.filter(c => c._id !== id));
            toast.success('Category deleted successfully!');
        } catch (error) { toast.error('Delete failed'); }
    };

    // Complaint handlers
    const resolveComplaint = async (id, status) => {
        try {
            await axios.put(`/api/admin/complaints/${id}`, { status }, { headers: { Authorization: `Bearer ${user.token}` } });
            setComplaints(complaints.map(c => c._id === id ? { ...c, status } : c));
            toast.success(`Complaint marked as ${status}!`);
        } catch (error) { toast.error('Action failed'); }
    };

    const deleteComplaint = async (id) => {
        if (!window.confirm('Delete this complaint record?')) return;
        try {
            await axios.delete(`/api/admin/complaints/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
            setComplaints(complaints.filter(c => c._id !== id));
            toast.success('Complaint record removed!');
        } catch (error) { toast.error('Delete failed'); }
    };

    // Gig handlers
    const updateGigStatus = async (id, status) => {
        try {
            await axios.put(`/api/admin/gigs/${id}`, { status }, { headers: { Authorization: `Bearer ${user.token}` } });
            setGigs(gigs.map(g => g._id === id ? { ...g, status } : g));
            toast.success(`Gig status updated to ${status}`);
        } catch (error) { toast.error('Update failed'); }
    };

    const deleteGig = async (id) => {
        if (!window.confirm('Are you sure you want to remove this service?')) return;
        try {
            await axios.delete(`/api/admin/gigs/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
            setGigs(gigs.filter(g => g._id !== id));
            toast.success('Gig removed successfully');
        } catch (error) { toast.error('Delete failed'); }
    };

    const handleGigUpdate = async (e) => {
        e.preventDefault();
        try {
            const updateData = { ...editingGig, freelancer: editingGig.freelancer?._id || editingGig.freelancer };
            const { data } = await axios.put(`/api/admin/gigs/${editingGig._id}`, updateData, { headers: { Authorization: `Bearer ${user.token}` } });
            setGigs(gigs.map(g => g._id === data._id ? data : g));
            setEditingGig(null);
            toast.success('Gig updated successfully');
        } catch (error) { toast.error('Update failed'); }
    };

    const deleteJob = async (id) => {
        if (!window.confirm('Are you sure you want to remove this project? This will also remove all associated proposals.')) return;
        try {
            await axios.delete(`/api/admin/jobs/${id}`, { headers: { Authorization: `Bearer ${user.token}` } });
            setJobs(jobs.filter(j => j._id !== id));
            toast.success('Job removed successfully');
        } catch (error) { toast.error('Delete failed'); }
    };

    const navItems = [
        { id: 'hero', name: 'Hero Section', icon: <FaHome /> },
        { id: 'users', name: 'Users', icon: <FaUsers /> },
        { id: 'verification', name: 'Verifications', icon: <FaCheckCircle /> },
        { id: 'jobs', name: 'Posted Jobs', icon: <FaBriefcase /> },
        { id: 'contracts', name: 'Contracts & Work', icon: <FaHandshake /> },
        { id: 'gigs', name: 'Services (Gigs)', icon: <FaList /> },
        { id: 'categories', name: 'Categories', icon: <FaTag /> },
        { id: 'complaints', name: 'Complaints', icon: <FaExclamationTriangle /> },
        { id: 'reports', name: 'Reports', icon: <FaChartPie /> },
    ];

    return (
        <div className="container-fluid py-4 min-vh-100 bg-light dashboard-page">
            <div className="row">
                {/* Sidebar */}
                <div className="col-lg-2">
                    <div className="card minimal-surface border-0 shadow-sm rounded-4 p-3 sticky-top admin-sidebar-card" style={{ top: '20px' }}>
                        <h5 className="fw-bold mb-4 px-2">Site Admin</h5>
                        <div className="nav flex-column nav-pills gap-2">
                            {navItems.map(item => (
                                <button
                                    key={item.id}
                                    className={`nav-link border-0 text-start d-flex align-items-center gap-2 py-2 px-3 rounded-3 transition-all ${activeTab === item.id ? 'active shadow-sm' : 'text-dark hover-bg-light'}`}
                                    onClick={() => setActiveTab(item.id)}
                                    style={activeTab === item.id ? { backgroundColor: '#0ea5e9', color: 'white' } : {}}
                                >
                                    {item.icon} {item.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="col-lg-10">
                    <div className="card minimal-surface border-0 shadow-sm rounded-4 p-4 p-lg-5">
                        <div className="d-flex justify-content-between align-items-center mb-4 dashboard-card-header">
                            <h2 className="fw-bold m-0">{navItems.find(n => n.id === activeTab)?.name}</h2>
                            {loading && <div className="spinner-border spinner-border-sm text-primary"></div>}
                        </div>

                        {activeTab === 'hero' && (
                            <div className="animate__animated animate__fadeIn">
                                <div className="mb-4">
                                    <label className="form-label fw-bold">Hero Title</label>
                                    <input type="text" className="form-control form-control-lg bg-light border-0" value={homeContent.heroTitle} onChange={(e) => setHomeContent({ ...homeContent, heroTitle: e.target.value })} />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label fw-bold">Hero Subtitle</label>
                                    <textarea className="form-control bg-light border-0" rows="3" value={homeContent.heroSubtitle} onChange={(e) => setHomeContent({ ...homeContent, heroSubtitle: e.target.value })}></textarea>
                                </div>
                                <div className="mb-4">
                                    <label className="form-label fw-bold">Hero Background Image</label>
                                    <div className="card border-dashed bg-light p-5 text-center mb-4 transition-all hover-bg-light-blue" style={{ border: '2px dashed #0ea5e9' }}>
                                        <div className="position-relative">
                                            <input type="file" className="form-control bg-light border-0 opacity-0 position-absolute w-100 h-100 cursor-pointer top-0 start-0" style={{ zIndex: 2 }} onChange={handleHeroUpload} accept="image/*" disabled={saving} />
                                            <div className="py-2">
                                                <div className="mb-3">
                                                    {saving ? (
                                                        <div className="spinner-border text-primary" role="status"></div>
                                                    ) : (
                                                        <FaUpload className="text-primary fs-1 mb-3" />
                                                    )}
                                                </div>
                                                <h5 className="fw-bold mb-1">Click to upload new background</h5>
                                                <p className="text-muted small">Supports JPG, PNG, GIF (Max 5MB)</p>
                                                <button className="btn btn-primary px-4 fw-bold mt-2" style={{ pointerEvents: 'none' }}>
                                                    Browse Files
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="row g-3">
                                        {homeContent.heroImages.map((img, i) => (
                                            <div className="col-md-3" key={i}>
                                                <div className={`card h-100 border-2 transition-all ${homeContent.activeHeroImage === img ? 'border-primary shadow-sm scale-105' : 'border-light opacity-75'}`}>
                                                    <img src={img} className="card-img-top" style={{ height: '120px', objectFit: 'cover' }} />
                                                    <div className="card-body p-2 d-flex justify-content-between">
                                                        <button
                                                            className={`btn btn-sm ${homeContent.activeHeroImage === img ? 'btn-primary shadow-sm' : 'btn-outline-primary'}`}
                                                            onClick={async () => {
                                                                const updated = { ...homeContent, activeHeroImage: img };
                                                                setHomeContent(updated);
                                                                try {
                                                                    await axios.put('/api/home-content', updated, { headers: { Authorization: `Bearer ${user.token}` } });
                                                                } catch (e) { toast.error('Failed to save selection'); }
                                                            }}
                                                        >
                                                            {homeContent.activeHeroImage === img ? <><FaCheck className="me-1" /> Active</> : 'Set Active'}
                                                        </button>
                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={async () => {
                                                                if (!window.confirm('Remove this image?')) return;
                                                                const updated = {
                                                                    ...homeContent,
                                                                    heroImages: homeContent.heroImages.filter((_, idx) => idx !== i),
                                                                    // If we're deleting the active image, clear it or set to empty
                                                                    activeHeroImage: homeContent.activeHeroImage === img ? '' : homeContent.activeHeroImage
                                                                };
                                                                setHomeContent(updated);
                                                                try {
                                                                    await axios.put('/api/home-content', updated, { headers: { Authorization: `Bearer ${user.token}` } });
                                                                } catch (e) { toast.error('Failed to sync changes'); }
                                                            }}
                                                        >
                                                            <FaTrash size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <button className="btn btn-primary btn-lg fw-bold px-5" onClick={handleHomeSave} disabled={saving}><FaSave className="me-2" /> Save Changes</button>
                            </div>
                        )}

                        {(activeTab === 'users' || activeTab === 'verification' || activeTab === 'gigs' || activeTab === 'jobs' || activeTab === 'contracts') && (
                            <div className="card minimal-surface minimal-surface-muted border-0 p-3 rounded-4 mb-4 shadow-sm animate__animated animate__fadeInDown">
                                <div className="row g-3">
                                    <div className="col-md-4">
                                        <div className="input-group shadow-sm rounded-3 overflow-hidden">
                                            <span className="input-group-text bg-white border-0"><FaSearch className="text-muted" /></span>
                                            <input
                                                type="text"
                                                className="form-control border-0 shadow-none ps-0 py-2"
                                                placeholder={activeTab === 'gigs' ? "Search services..." : activeTab === 'jobs' ? "Search job titles..." : activeTab === 'contracts' ? "Search projects..." : "Search name or email..."}
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    {activeTab === 'users' && (
                                        <div className="col-md-3">
                                            <select className="form-select border-0 shadow-sm py-2" value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
                                                <option value="all">All Roles</option>
                                                <option value="client">Clients</option>
                                                <option value="freelancer">Freelancers</option>
                                                <option value="admin">Admins</option>
                                            </select>
                                        </div>
                                    )}
                                    {activeTab === 'verification' && (
                                        <div className="col-md-3">
                                            <select className="form-select border-0 shadow-sm py-2" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                                <option value="all">All Status</option>
                                                <option value="verified">Verified</option>
                                                <option value="pending">Pending</option>
                                            </select>
                                        </div>
                                    )}
                                    {activeTab === 'gigs' && (
                                        <div className="col-md-3">
                                            <select className="form-select border-0 shadow-sm py-2" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                                <option value="all">All Status</option>
                                                <option value="active">Active</option>
                                                <option value="pending">Pending</option>
                                                <option value="rejected">Rejected</option>
                                            </select>
                                        </div>
                                    )}
                                    <div className="col-md-3">
                                        <select className="form-select border-0 shadow-sm py-2" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                                            <option value="newest">Newest First</option>
                                            <option value="oldest">Oldest First</option>
                                            <option value="name-asc">Name (A-Z)</option>
                                            <option value="name-desc">Name (Z-A)</option>
                                            {activeTab === 'gigs' && <option value="price-high">Price: High to Low</option>}
                                            {activeTab === 'gigs' && <option value="price-low">Price: Low to High</option>}
                                        </select>
                                    </div>
                                    <div className="col-md-2 text-end">
                                        <button className="btn btn-primary w-100 fw-bold py-2 shadow-sm" onClick={() => { setSearchTerm(''); setFilterRole('all'); setFilterStatus('all'); setSortBy('newest'); }}>Reset</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'users' && (
                            <div className="table-responsive minimal-table-shell">
                                <table className="table minimal-table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Joined At</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users
                                            .filter(u => {
                                                const search = searchTerm.toLowerCase();
                                                const matchesSearch = (u.name || '').toLowerCase().includes(search) || (u.email || '').toLowerCase().includes(search);
                                                const matchesRole = filterRole === 'all' || u.role === filterRole;
                                                return matchesSearch && matchesRole;
                                            })
                                            .sort((a, b) => {
                                                if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
                                                if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
                                                if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
                                                if (sortBy === 'name-desc') return (b.name || '').localeCompare(a.name || '');
                                                return 0;
                                            })
                                            .map(u => (
                                                <tr key={u._id}>
                                                    <td><span className="fw-bold">{u.name}</span></td>
                                                    <td>{u.email}</td>
                                                    <td><span className={`badge ${u.role === 'admin' ? 'bg-danger' : u.role === 'freelancer' ? 'bg-success' : 'bg-primary'}`}>{u.role.toUpperCase()}</span></td>
                                                    <td className="text-muted small">{new Date(u.createdAt).toLocaleDateString()}</td>
                                                    <td>
                                                        {u.role !== 'admin' ? (
                                                            <button onClick={() => deleteUser(u._id)} className="btn btn-sm btn-outline-danger rounded-circle p-2" title="Delete User"><FaTrash /></button>
                                                        ) : (
                                                            <span className="text-muted small">Protected</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'verification' && (
                            <div className="row g-4">
                                {profiles
                                    .filter(p => {
                                        const search = searchTerm.toLowerCase();
                                        const matchesSearch = (p.user?.name || '').toLowerCase().includes(search) || (p.user?.email || '').toLowerCase().includes(search);
                                        const matchesStatus = filterStatus === 'all' || (filterStatus === 'verified' ? p.isVerified : !p.isVerified);
                                        return matchesSearch && matchesStatus;
                                    })
                                    .sort((a, b) => {
                                        if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
                                        if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
                                        if (sortBy === 'name-asc') return (a.user?.name || '').localeCompare(b.user?.name || '');
                                        if (sortBy === 'name-desc') return (b.user?.name || '').localeCompare(a.user?.name || '');
                                        return 0;
                                    })
                                    .map(p => (
                                        <div className="col-md-6" key={p._id}>
                                            <div className="card border shadow-sm rounded-3 p-3">
                                                <div className="d-flex align-items-center gap-3 mb-3">
                                                    <div className="bg-light rounded-circle border d-flex align-items-center justify-content-center overflow-hidden" style={{ width: '60px', height: '60px', minWidth: '60px' }}>
                                                        {p.profileImage ? (
                                                            <img src={p.profileImage} className="w-100 h-100 object-fit-cover" />
                                                        ) : (
                                                            <FaUser className="text-muted" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <h6 className="fw-bold mb-0">{p.user?.name}</h6>
                                                        <span className="text-muted small">{p.user?.email}</span>
                                                    </div>
                                                    <div className="ms-auto">
                                                        {p.isVerified ?
                                                            <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill d-flex align-items-center gap-1"><FaCheck /> Verified</span> :
                                                            <span className="badge bg-warning-subtle text-warning px-3 py-2 rounded-pill">Pending</span>
                                                        }
                                                    </div>
                                                </div>
                                                <p className="text-muted small mb-3 line-clamp-3">{p.bio}</p>
                                                <div className="d-flex gap-2">
                                                    {!p.isVerified ?
                                                        <button onClick={() => toggleVerification(p._id, true)} className="btn btn-success flex-grow-1 fw-bold">Verify Profile</button> :
                                                        <button onClick={() => toggleVerification(p._id, false)} className="btn btn-outline-danger flex-grow-1 fw-bold">Revoke Verification</button>
                                                    }
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        )}

                        {activeTab === 'jobs' && (
                            <div className="table-responsive minimal-table-shell">
                                <table className="table minimal-table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Project Details</th>
                                            <th>Client</th>
                                            <th>Budget</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {jobs
                                            .filter(j => {
                                                const search = searchTerm.toLowerCase();
                                                const matchesSearch = (j.title || '').toLowerCase().includes(search) || (j.client?.name || '').toLowerCase().includes(search);
                                                const matchesStatus = filterStatus === 'all' || j.status === filterStatus;
                                                return matchesSearch && matchesStatus;
                                            })
                                            .sort((a, b) => {
                                                if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
                                                if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
                                                return 0;
                                            })
                                            .map(j => (
                                                <tr key={j._id}>
                                                    <td>
                                                        <div className="fw-bold small">{j.title}</div>
                                                        <div className="text-muted smallest">{j.category}</div>
                                                    </td>
                                                    <td>
                                                        <div className="small fw-semibold">{j.client?.name}</div>
                                                        <div className="text-muted smallest">{j.client?.email}</div>
                                                    </td>
                                                    <td className="fw-bold text-dark">₹{j.budget}</td>
                                                    <td>
                                                        <span className={`badge ${j.status === 'open' ? 'bg-primary' :
                                                            j.status === 'in-progress' ? 'bg-warning' :
                                                                j.status === 'completed' ? 'bg-success' : 'bg-secondary'
                                                            }`}>{j.status?.toUpperCase() || 'UNKNOWN'}</span>
                                                    </td>
                                                    <td>
                                                        <div className="d-flex gap-1">
                                                            <button onClick={() => deleteJob(j._id)} className="btn btn-sm btn-outline-danger" title="Remove Project"><FaTrash /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'contracts' && (
                            <div className="table-responsive minimal-table-shell">
                                <table className="table minimal-table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Project & Delivery</th>
                                            <th>Parties</th>
                                            <th>Amount</th>
                                            <th>Progress</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {contracts
                                            .filter(c => {
                                                const search = searchTerm.toLowerCase();
                                                return (c.job?.title || '').toLowerCase().includes(search) ||
                                                    (c.client?.name || '').toLowerCase().includes(search) ||
                                                    (c.freelancer?.name || '').toLowerCase().includes(search);
                                            })
                                            .map(c => (
                                                <tr key={c._id}>
                                                    <td>
                                                        <div className="fw-bold small">{c.job?.title}</div>
                                                        {c.submittedWork ? (
                                                            <a href={c.submittedWork} target="_blank" rel="noopener noreferrer" className="badge bg-success text-decoration-none">View Work</a>
                                                        ) : (
                                                            <span className="text-muted smallest">No work submitted yet</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <div className="smallest"><span className="text-muted text-uppercase fw-bold">Client:</span> {c.client?.name}</div>
                                                        <div className="smallest"><span className="text-muted text-uppercase fw-bold">Freelancer:</span> {c.freelancer?.name}</div>
                                                    </td>
                                                    <td className="fw-bold text-dark small">₹{c.amount}</td>
                                                    <td style={{ width: '150px' }}>
                                                        <div className="progress" style={{ height: '6px' }}>
                                                            <div className="progress-bar bg-primary" style={{ width: `${c.progress}%` }}></div>
                                                        </div>
                                                        <div className="smallest text-muted mt-1">{c.progress}% Complete</div>
                                                    </td>
                                                    <td>
                                                        <span className={`badge px-2 py-1 rounded-pill ${c.status === 'completed' ? 'bg-success' : 'bg-primary'}`}>
                                                            {c.status.toUpperCase()}
                                                        </span>
                                                        <div className="smallest text-muted mt-1">{c.paymentStatus.toUpperCase()}</div>
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'gigs' && (
                            <div className="table-responsive minimal-table-shell">
                                <table className="table minimal-table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Service Details</th>
                                            <th>Freelancer</th>
                                            <th>Price</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {gigs
                                            .filter(g => {
                                                const search = searchTerm.toLowerCase();
                                                const matchesSearch = (g.title || '').toLowerCase().includes(search) || (g.freelancer?.name || '').toLowerCase().includes(search);
                                                const matchesStatus = filterStatus === 'all' || g.status === filterStatus;
                                                return matchesSearch && matchesStatus;
                                            })
                                            .sort((a, b) => {
                                                if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
                                                if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
                                                if (sortBy === 'name-asc') return (a.title || '').localeCompare(b.title || '');
                                                if (sortBy === 'name-desc') return (b.title || '').localeCompare(a.title || '');
                                                if (sortBy === 'price-high') return b.price - a.price;
                                                if (sortBy === 'price-low') return a.price - b.price;
                                                return 0;
                                            })
                                            .map(g => (
                                                <tr key={g._id}>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <img src={g.imageUrl} width="50" height="40" className="rounded object-fit-cover shadow-sm" />
                                                            <div>
                                                                <div className="fw-bold small">{g.title}</div>
                                                                <div className="text-muted smallest">{g.category}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="small fw-semibold">{g.freelancer?.name}</div>
                                                        <div className="text-muted smallest">{g.freelancer?.email}</div>
                                                    </td>
                                                    <td className="fw-bold text-primary">₹{g.price}</td>
                                                    <td>
                                                        <span className={`badge ${g.status === 'active' ? 'bg-success' :
                                                            g.status === 'pending' ? 'bg-warning' :
                                                                g.status === 'rejected' ? 'bg-danger' : 'bg-secondary'
                                                            }`}>{g.status?.toUpperCase() || 'UNKNOWN'}</span>
                                                    </td>
                                                    <td>
                                                        <div className="d-flex gap-1">
                                                            {g.status === 'pending' && (
                                                                <button onClick={() => updateGigStatus(g._id, 'active')} className="btn btn-sm btn-success" title="Approve"><FaCheck /></button>
                                                            )}
                                                            {g.status === 'active' && (
                                                                <button onClick={() => updateGigStatus(g._id, 'rejected')} className="btn btn-sm btn-warning" title="Reject/Violates Policy"><FaBan /></button>
                                                            )}
                                                            <button onClick={() => setEditingGig(g)} className="btn btn-sm btn-outline-primary" title="Edit Details"><FaEdit /></button>
                                                            <button onClick={() => deleteGig(g._id)} className="btn btn-sm btn-outline-danger" title="Remove Service"><FaTrash /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'categories' && (
                            <div>
                                <div className="card minimal-surface minimal-surface-muted border-0 p-4 mb-4">
                                    <h6 className="fw-bold mb-3">Add New Category</h6>
                                    <div className="row g-3">
                                        <div className="col-md-4"><input type="text" className="form-control" placeholder="Name" value={newCategory.name} onChange={e => setNewCategory({ ...newCategory, name: e.target.value })} /></div>
                                        <div className="col-md-6"><input type="text" className="form-control" placeholder="Description" value={newCategory.description} onChange={e => setNewCategory({ ...newCategory, description: e.target.value })} /></div>
                                        <div className="col-md-2"><button onClick={addCategory} className="btn btn-primary w-100 fw-bold">Add</button></div>
                                    </div>
                                </div>
                                <div className="row g-3">
                                    {categories.map(c => (
                                        <div className="col-md-4" key={c._id}>
                                                <div className="card minimal-surface shadow-sm border p-3 d-flex flex-row justify-content-between align-items-center">
                                                <div><div className="fw-bold">{c.name}</div><div className="text-muted small">{c.description}</div></div>
                                                <button onClick={() => deleteCategory(c._id)} className="btn btn-link text-danger p-0"><FaTrash /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'complaints' && (
                            <div className="animate__animated animate__fadeIn">
                                {complaints.some(c => c.status !== 'pending') && (
                                    <div className="d-flex justify-content-end mb-4">
                                        <button
                                            onClick={async () => {
                                                if (!window.confirm('Remove all resolved and ignored complaints?')) return;
                                                const resolvedIds = complaints.filter(c => c.status !== 'pending').map(c => c._id);
                                                try {
                                                    await Promise.all(resolvedIds.map(id => axios.delete(`/api/admin/complaints/${id}`, { headers: { Authorization: `Bearer ${user.token}` } })));
                                                    setComplaints(complaints.filter(c => c.status === 'pending'));
                                                } catch (e) { toast.error('Some deletions failed'); }
                                            }}
                                            className="btn btn-danger btn-sm fw-bold px-3 d-flex align-items-center gap-2"
                                        >
                                            <FaTrash size={12} /> Clear Resolved
                                        </button>
                                    </div>
                                )}
                                <div className="row g-4">
                                    {complaints.length === 0 ? (
                                        <div className="col-12 text-center py-5 text-muted">
                                            <FaCheckCircle size={48} className="mb-3 opacity-25" />
                                            <p>No complaints reported yet.</p>
                                        </div>
                                    ) : (
                                        complaints.map(c => (
                                            <div className="col-12" key={c._id}>
                                                <div className="card minimal-surface border shadow-sm rounded-4 overflow-hidden">
                                                    <div className="card-header border-bottom p-3 d-flex justify-content-between align-items-center">
                                                        <div className="d-flex align-items-center gap-2">
                                                            <FaExclamationTriangle className={c.status === 'pending' ? "text-warning" : "text-muted"} />
                                                            <span className="fw-bold">{c.subject}</span>
                                                        </div>
                                                        <span className={`badge ${c.status === 'pending' ? 'bg-warning' :
                                                            c.status === 'resolved' ? 'bg-success' : 'bg-secondary'
                                                            }`}>{c.status.toUpperCase()}</span>
                                                    </div>
                                                    <div className="card-body p-3">
                                                        <div className="mb-3">
                                                            <small className="text-muted d-block">From:</small>
                                                            <span className="fw-semibold text-primary">{c.user?.name}</span>
                                                            <small className="text-muted ms-2">({c.user?.email})</small>
                                                        </div>
                                                        <div className="p-3 bg-light rounded-3 mb-3 border-start border-4 border-warning">
                                                            {c.message}
                                                        </div>
                                                        {c.status === 'pending' ? (
                                                            <div className="d-flex gap-2">
                                                                <button onClick={() => resolveComplaint(c._id, 'resolved')} className="btn btn-success btn-sm px-4 fw-bold shadow-sm">Mark as Resolved</button>
                                                                <button onClick={() => resolveComplaint(c._id, 'ignored')} className="btn btn-outline-secondary btn-sm px-4">Ignore</button>
                                                            </div>
                                                        ) : (
                                                            <div className="d-flex justify-content-end">
                                                                <button onClick={() => deleteComplaint(c._id)} className="btn btn-outline-danger btn-sm px-3 d-flex align-items-center gap-2 transition-all">
                                                                    <FaTrash size={12} /> Remove Record
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'reports' && (
                            <AdminReports />
                        )}
                    </div>
                </div>
            </div>

            {/* Edit Gig Modal */}
            {editingGig && (
                <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4">
                            <form onSubmit={handleGigUpdate}>
                                <div className="modal-header border-0 p-4 pb-0">
                                    <h5 className="modal-title fw-bold">Edit Service Details</h5>
                                    <button type="button" className="btn-close" onClick={() => setEditingGig(null)}></button>
                                </div>
                                <div className="modal-body p-4">
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted uppercase">Title</label>
                                        <input type="text" className="form-control bg-light border-0 py-2" value={editingGig.title} onChange={e => setEditingGig({ ...editingGig, title: e.target.value })} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted uppercase">Description</label>
                                        <textarea className="form-control bg-light border-0" rows="4" value={editingGig.description} onChange={e => setEditingGig({ ...editingGig, description: e.target.value })} required></textarea>
                                    </div>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted uppercase">Price (₹)</label>
                                            <input type="number" className="form-control bg-light border-0 py-2" value={editingGig.price} onChange={e => setEditingGig({ ...editingGig, price: e.target.value })} required />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted uppercase">Delivery Time (Days)</label>
                                            <input type="number" className="form-control bg-light border-0 py-2" value={editingGig.deliveryTime} onChange={e => setEditingGig({ ...editingGig, deliveryTime: e.target.value })} required />
                                        </div>
                                    </div>
                                    <div className="mt-3">
                                        <label className="form-label small fw-bold text-muted uppercase">Status</label>
                                        <select className="form-select bg-light border-0 py-2" value={editingGig.status} onChange={e => setEditingGig({ ...editingGig, status: e.target.value })}>
                                            <option value="pending">Pending</option>
                                            <option value="active">Active</option>
                                            <option value="paused">Paused</option>
                                            <option value="rejected">Rejected (Violates Policy)</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer border-0 p-4 pt-0">
                                    <button type="button" className="btn btn-light px-4" onClick={() => setEditingGig(null)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary px-4 fw-bold">Save Changes</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
