import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaBell, FaCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const NotificationCenter = ({ token }) => {
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        if (!token) return;
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const { data } = await axios.get('/api/notifications', config);
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 15000); // Poll every 15s
        return () => clearInterval(interval);
    }, [token]);

    const markAsRead = async (id) => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.put(`/api/notifications/${id}/read`, {}, config);
            setNotifications(notifications.map(n => n._id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.put('/api/notifications/read-all', {}, config);
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    return (
        <div className="position-relative notification-center">
            <button
                className="btn btn-link nav-link position-relative border-0 shadow-none px-2"
                onClick={() => setShowDropdown(!showDropdown)}
                style={{ color: '#4b5563' }}
            >
                <FaBell size={20} />
                {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-white" style={{ fontSize: '0.6rem', padding: '0.25em 0.4em' }}>
                        {unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <div
                    className="dropdown-menu dropdown-menu-end show shadow-lg border-0 p-0 overflow-hidden notification-dropdown"
                    style={{ width: '320px', position: 'absolute', right: 0, top: '100%', marginTop: '10px', borderRadius: '16px', zIndex: 1050 }}
                >
                    <div className="p-3 bg-white border-bottom d-flex justify-content-between align-items-center">
                        <h6 className="fw-bold mb-0">Notifications</h6>
                        {unreadCount > 0 && (
                            <button className="btn btn-link btn-sm p-0 text-decoration-none small text-primary fw-bold" onClick={markAllAsRead}>
                                Mark all as read
                            </button>
                        )}
                    </div>
                    <div className="notification-list" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                        {notifications.length > 0 ? (
                            notifications.map(n => (
                                <div
                                    key={n._id}
                                    className={`p-3 border-bottom transition-all ${!n.isRead ? 'bg-light' : ''}`}
                                    onClick={() => !n.isRead && markAsRead(n._id)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div className="d-flex gap-3">
                                        <div className={`mt-1 flex-shrink-0`}>
                                            <FaCircle
                                                className={`text-${n.type === 'danger' ? 'danger' : n.type === 'success' ? 'success' : 'primary'}`}
                                                size={8}
                                                style={{ opacity: n.isRead ? 0.3 : 1 }}
                                            />
                                        </div>
                                        <div>
                                            <p className="fw-bold mb-1 small text-dark">{n.title}</p>
                                            <p className="text-muted small mb-1 lh-sm">{n.message}</p>
                                            <span className="text-muted" style={{ fontSize: '0.65rem' }}>
                                                {new Date(n.createdAt).toLocaleString()}
                                            </span>
                                            {n.link && (
                                                <Link to={n.link} className="d-block mt-1 small text-primary fw-bold text-decoration-none">
                                                    View Details
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-5 text-center text-muted">
                                <FaBell size={30} className="mb-2 opacity-25" />
                                <p className="small mb-0">No notifications yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {showDropdown && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100"
                    style={{ zIndex: 1040 }}
                    onClick={() => setShowDropdown(false)}
                ></div>
            )}
        </div>
    );
};

export default NotificationCenter;
