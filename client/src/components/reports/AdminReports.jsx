import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { FaUsers, FaBriefcase, FaMoneyBillWave, FaExclamationTriangle, FaFilter } from 'react-icons/fa';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';
import { AuthContext } from '../../context/AuthContext';

const AdminReports = () => {
    const { user } = useContext(AuthContext);
    const [data, setData] = useState({
        users: [],
        gigs: [],
        categories: [],
        contracts: [],
        payments: [],
        complaints: []
    });
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('all'); // all, month, year

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/reports/admin', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setData(res.data);
        } catch (error) {
            console.error('Error fetching admin reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterByDate = (items) => {
        if (!items) return [];
        const now = new Date();
        return items.filter(item => {
            const itemDate = new Date(item.createdAt || item.date || Date.now());
            if (dateRange === 'month') {
                return (now.getFullYear() === itemDate.getFullYear() && now.getMonth() === itemDate.getMonth());
            } else if (dateRange === 'year') {
                return now.getFullYear() === itemDate.getFullYear();
            }
            return true;
        });
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    const fUsers = filterByDate(data.users);
    const fContracts = filterByDate(data.contracts);
    const fGigs = filterByDate(data.gigs);
    const fComplaints = filterByDate(data.complaints);

    // Prepare chart data
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Revenue & Orders Trend (Last 6 Months)
    const getTrendData = () => {
        const trendData = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            trendData.push({
                name: monthNames[d.getMonth()],
                revenue: 0,
                orders: 0,
                month: d.getMonth(),
                year: d.getFullYear()
            });
        }
        
        fContracts.forEach(c => {
            const date = new Date(c.createdAt);
            const dataPoint = trendData.find(t => t.month === date.getMonth() && t.year === date.getFullYear());
            if (dataPoint) {
                dataPoint.orders += 1;
                dataPoint.revenue += c.amount || 0;
            }
        });
        return trendData;
    };

    // User Roles Distribution
    const roleColors = ['#0088FE', '#00C49F', '#FFBB28'];
    const getRoleDistribution = () => {
        const roles = { admin: 0, freelancer: 0, client: 0 };
        fUsers.forEach(u => {
            if (roles[u.role] !== undefined) roles[u.role]++;
        });
        return Object.keys(roles).map(key => ({ name: key.toUpperCase(), value: roles[key] })).filter(r => r.value > 0);
    };

    const trendData = getTrendData();
    const roleData = getRoleDistribution();

    return (
        <div className="animate__animated animate__fadeIn">
            {/* Header controls */}
            <div className="d-flex justify-content-between align-items-center mb-4 minimal-surface p-3 rounded-4 shadow-sm">
                <div className="d-flex align-items-center gap-3">
                    <FaFilter className="text-muted" />
                    <select className="form-select border-0 bg-light" value={dateRange} onChange={e => setDateRange(e.target.value)} style={{ width: '150px' }}>
                        <option value="all">All Time</option>
                        <option value="month">This Month</option>
                        <option value="year">This Year</option>
                    </select>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-primary border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-primary-subtle p-3 me-3 text-primary icon-label-wrapper">
                                <FaUsers size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Total Users</h6>
                                <h3 className="mb-0 fw-bold">{fUsers.length}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-success border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-success-subtle p-3 me-3 text-success icon-label-wrapper">
                                <FaBriefcase size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Services</h6>
                                <h3 className="mb-0 fw-bold">{Math.max(fGigs.length, data.gigs?.length || 0)}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-info border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-info-subtle p-3 me-3 text-info icon-label-wrapper">
                                <FaMoneyBillWave size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">All Orders</h6>
                                <h3 className="mb-0 fw-bold">{fContracts.length}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-warning border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-warning-subtle p-3 me-3 text-warning icon-label-wrapper">
                                <FaExclamationTriangle size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Complaints</h6>
                                <h3 className="mb-0 fw-bold">{fComplaints.length}</h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="row g-4 mb-4">
                <div className="col-lg-8">
                    <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 h-100 bg-white">
                        <div className="card-header border-bottom p-4">
                            <h5 className="fw-bold mb-0">Revenue & Orders Trend</h5>
                        </div>
                        <div className="card-body p-4" style={{ height: '350px', minHeight: '350px' }}>
                            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#82ca9d" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" />
                                    <YAxis yAxisId="left" />
                                    <YAxis yAxisId="right" orientation="right" />
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <Tooltip />
                                    <Legend />
                                    <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorRevenue)" />
                                    <Area yAxisId="right" type="monotone" dataKey="orders" name="Orders" stroke="#82ca9d" fillOpacity={1} fill="url(#colorOrders)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 h-100 bg-white">
                        <div className="card-header border-bottom p-4">
                            <h5 className="fw-bold mb-0">User Distribution</h5>
                        </div>
                        <div className="card-body p-4 d-flex justify-content-center align-items-center" style={{ height: '350px', minHeight: '350px' }}>
                            {roleData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                    <PieChart>
                                        <Pie
                                            data={roleData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {roleData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={roleColors[index % roleColors.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="text-muted">No user data available</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 bg-white overflow-hidden">
                <div className="card-header border-bottom p-4">
                    <h5 className="fw-bold mb-0">Order & Contract Reports</h5>
                </div>
                <div className="card-body p-4 bg-light bg-opacity-25">
                    <div className="table-responsive minimal-table-shell">
                        <table className="table minimal-table report-table mb-0">
                            <thead>
                                <tr>
                                    <th className="rounded-start">Date</th>
                                    <th>Client</th>
                                    <th>Freelancer</th>
                                    <th>Amount</th>
                                    <th className="text-end rounded-end">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fContracts.slice(0, 10).map((c, i) => (
                                    <tr key={i}>
                                        <td className="fw-medium text-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                                        <td className="fw-bold text-dark">{c.client?.name || 'Unknown'}</td>
                                        <td className="fw-bold text-dark">{c.freelancer?.name || 'Unknown'}</td>
                                        <td className="text-amount text-success">₹{c.amount}</td>
                                        <td className="text-end">
                                            <span className={`badge badge-premium ${c.status === 'completed' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'} `}>
                                                {c.status?.toUpperCase() || 'UNKNOWN'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {fContracts.length === 0 && <tr><td colSpan="5" className="text-center py-5 text-muted bg-white rounded-4">No records found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
        </div>
    );
};

export default AdminReports;
