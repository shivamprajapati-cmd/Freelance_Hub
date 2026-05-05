import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FaUserCircle, FaBriefcase, FaSignOutAlt, FaBell } from 'react-icons/fa';
import logo from '../assets/logo.png';
import NotificationCenter from './NotificationCenter';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [unreadCount, setUnreadCount] = useState(0);
    const [hasPaymentNotification, setHasPaymentNotification] = useState(false);
    const [profileImage, setProfileImage] = useState(null);

    const fetchNotifications = async () => {
        if (!user || !user.token) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            // Fetch unread messages
            const { data: msgData } = await axios.get('/api/messages/unread/counts', config);
            const total = msgData.reduce((acc, curr) => acc + (curr.count || 0), 0);
            setUnreadCount(total);

            // Fetch payment status
            const { data: contractData } = await axios.get('/api/contracts', config);
            let paymentUpdate = false;
            if (user.role === 'client') {
                // Client sees a dot if there are active/completed contracts that are UNPAID
                paymentUpdate = contractData.some(c => c.paymentStatus === 'unpaid' && (c.status === 'completed' || c.progress === 100));
            } else if (user.role === 'freelancer') {
                // Freelancer sees a dot if there are contracts that are PAID (lately)
                // For simplicity, showing dot if there are any PAID contracts in last 1 days
                const oneDaysAgo = new Date();
                oneDaysAgo.setDate(oneDaysAgo.getDate() - 1);
                paymentUpdate = contractData.some(c => c.paymentStatus === 'paid' && new Date(c.updatedAt) > oneDaysAgo);
            }
            setHasPaymentNotification(paymentUpdate);

            // Fetch profile image
            try {
                const { data: profileData } = await axios.get('/api/profiles/me', config);
                setProfileImage(profileData.profileImage);
            } catch (e) {
                console.log('No profile found');
            }
        } catch (error) {
            console.error('Error fetching notifications in navbar:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [user]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light sticky-top py-2 navbar-custom">
            <div className="container">
                <Link className="navbar-brand navbar-brand-premium fw-bold d-flex align-items-center" to="/" style={{ letterSpacing: '-0.5px' }}>
                    <div className="me-3 navbar-brand-img" style={{ height: '54px', display: 'flex', alignItems: 'center', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.05))' }}>
                        <img src={logo} alt="Logo" style={{ height: '100%', width: 'auto', objectFit: 'contain' }} />
                    </div>
                    <div className="d-flex flex-column navbar-brand-copy" style={{ borderLeft: '2px solid rgba(16, 185, 129, 0.2)', paddingLeft: '15px' }}>
                        <span className="lh-1 text-theme-gradient" style={{ fontSize: '1.5rem', fontWeight: '900', letterSpacing: '-0.02em' }}>Freelance</span>
                        <span className="lh-1 text-uppercase fw-extrabold" style={{ color: 'var(--secondary-color)', fontSize: '0.75rem', letterSpacing: '3px', marginTop: '2px', opacity: '0.9' }}>Digital Hub</span>
                    </div>
                </Link>
                <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse navbar-collapse-premium" id="navbarNav">
                    <ul className="navbar-nav ms-auto align-items-center gap-1 navbar-nav-premium">
                        <li className="nav-item">
                            <Link className="nav-link fw-semibold px-lg-3" to="/jobs">Browse Jobs</Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link fw-semibold px-lg-3" to="/freelancers">Find Talent</Link>
                        </li>
                        {user && (
                            <li className="nav-item px-lg-2">
                                <NotificationCenter token={user.token} />
                            </li>
                        )}
                        {user ? (
                            <>
                                {user.role !== 'admin' && (
                                    <li className="nav-item">
                                        <Link className="nav-link fw-semibold px-lg-3 d-flex align-items-center gap-1" to={user.role === 'client' ? '/client-dashboard' : '/freelancer-dashboard'}>
                                            Dashboard
                                            {unreadCount > 0 && (
                                                <span className="badge bg-danger rounded-pill p-1" style={{ fontSize: '0.65rem' }}>{unreadCount}</span>
                                            )}
                                        </Link>
                                    </li>
                                )}
                                {user.role === 'client' && (
                                    <li className="nav-item ms-lg-2">
                                        <Link className="btn btn-primary nav-btn-premium ms-lg-2" to="/post-job">
                                            Post a Job
                                        </Link>
                                    </li>
                                )}
                                {user.role === 'freelancer' && (
                                    <li className="nav-item ms-lg-2">
                                        <Link className="btn btn-outline-primary nav-btn-premium ms-lg-2" to="/manage-gigs">
                                            Manage Gigs
                                        </Link>
                                    </li>
                                )}
                                <li className="nav-item dropdown ms-lg-3">
                                    <a className="nav-link dropdown-toggle d-flex align-items-center fw-semibold pb-1 shadow-none" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                        <div className="user-avatar-wrapper bg-white p-1 rounded-circle me-2 border shadow-sm position-relative">
                                            <img
                                                src={profileImage || `https://ui-avatars.com/api/?name=${user.name}&background=10b981&color=fff`}
                                                alt="User"
                                                className="rounded-circle"
                                                width="32"
                                                height="32"
                                                style={{ objectFit: 'cover' }}
                                            />
                                            {hasPaymentNotification && (
                                                <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-white rounded-circle shadow-sm"></span>
                                            )}
                                        </div>
                                        <span className="d-none d-xl-inline">{user.name}</span>
                                    </a>
                                    <ul className="dropdown-menu dropdown-menu-end dropdown-menu-custom border-0 shadow-lg mt-2">
                                        <li className="px-3 py-2 border-bottom mb-2 d-xl-none">
                                            <span className="fw-bold text-dark">{user.name}</span>
                                            <div className="small text-muted">{user.email}</div>
                                        </li>
                                        {user.role === 'admin' && (
                                            <li><Link className="dropdown-item dropdown-item-custom py-2 fw-bold text-primary" to="/admin/dashboard">Admin Panel</Link></li>
                                        )}
                                        <li><Link className="dropdown-item dropdown-item-custom py-2" to="/profile">My Profile</Link></li>
                                        {user.role !== 'admin' && (
                                            <>
                                                <li>
                                                    <Link className="dropdown-item dropdown-item-custom py-2 d-flex align-items-center justify-content-between" to="/payments">
                                                        <span>Payments</span>
                                                        {hasPaymentNotification && <span className="p-1 bg-danger border border-white rounded-circle"></span>}
                                                    </Link>
                                                </li>
                                                <li><Link className="dropdown-item dropdown-item-custom py-2" to="/contact">Support Center</Link></li>
                                            </>
                                        )}
                                        <li><hr className="dropdown-divider opacity-50" /></li>
                                        <li>
                                            <button className="dropdown-item dropdown-item-custom text-danger py-2 d-flex align-items-center" onClick={handleLogout}>
                                                <FaSignOutAlt className="me-2" /> Logout
                                            </button>
                                        </li>
                                    </ul>
                                </li>
                            </>
                        ) : (
                            <>
                                <li className="nav-item ms-lg-3">
                                    <Link className="nav-link fw-semibold px-lg-3" to="/login">Login</Link>
                                </li>
                                <li className="nav-item ms-lg-2">
                                    <Link className="btn btn-primary nav-btn-premium h-100" to="/register">
                                        Join Now
                                    </Link>
                                </li>
                            </>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
};


export default Navbar;
