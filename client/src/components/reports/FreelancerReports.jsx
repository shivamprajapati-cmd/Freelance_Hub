import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { FaChartBar, FaEye, FaShoppingBag, FaStar, FaFilter } from 'react-icons/fa';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';
import { AuthContext } from '../../context/AuthContext';

const FreelancerReports = () => {
    const { user } = useContext(AuthContext);
    const [data, setData] = useState({
        gigs: [],
        contracts: [],
        payments: [],
        reviews: []
    });
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('all');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/reports/freelancer', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setData(res.data);
        } catch (error) {
            console.error('Error fetching freelancer reports:', error);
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

    const fContracts = filterByDate(data.contracts);
    const paidOrders = fContracts.filter(c => c.paymentStatus === 'paid');
    const totalEarnings = paidOrders.reduce((a, b) => a + b.amount, 0);

    // Prepare chart data
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Earnings & Orders Trend (Last 6 Months)
    const getTrendData = () => {
        const trendData = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            trendData.push({
                name: monthNames[d.getMonth()],
                earnings: 0,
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
                // Only add earnings for paid contracts
                if (c.paymentStatus === 'paid' || c.status === 'completed') {
                    dataPoint.earnings += c.amount || 0;
                }
            }
        });
        return trendData;
    };

    const trendData = getTrendData();

    return (
        <div className="animate__animated animate__fadeIn">
            {/* Header controls */}
            <div className="d-flex justify-content-between align-items-center mb-4 minimal-surface p-3 rounded-4 shadow-sm border">
                <div className="d-flex align-items-center gap-3">
                    <FaFilter className="text-muted" />
                    <select className="form-select border-0 bg-light fw-bold" value={dateRange} onChange={e => setDateRange(e.target.value)} style={{ width: '150px' }}>
                        <option value="all">All Time History</option>
                        <option value="month">This Month</option>
                        <option value="year">This Year</option>
                    </select>
                </div>
            </div>

            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-primary border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-primary-subtle p-3 me-3 text-primary icon-label-wrapper">
                                <FaShoppingBag size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Active Projects</h6>
                                <h3 className="mb-0 fw-bold">{fContracts.filter(c => c.status === 'active').length}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-success border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-success-subtle p-3 me-3 text-success icon-label-wrapper">
                                <FaChartBar size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Total Earnings</h6>
                                <h3 className="mb-0 fw-bold text-success">₹{totalEarnings}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-info border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-info-subtle p-3 me-3 text-info icon-label-wrapper">
                                <FaEye size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Active Services</h6>
                                <h3 className="mb-0 fw-bold">{data.gigs?.length || 0}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-warning border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-warning-subtle p-3 me-3 text-warning icon-label-wrapper">
                                <FaStar size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Reviews</h6>
                                <h3 className="mb-0 fw-bold">{data.reviews?.length || 0}</h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="row g-4 mb-4">
                <div className="col-12">
                    <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 h-100 bg-white">
                        <div className="card-header border-bottom p-4">
                            <h5 className="fw-bold mb-0">Earnings & Orders Summary</h5>
                        </div>
                        <div className="card-body p-4" style={{ height: '350px', minHeight: '350px' }}>
                            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorOrdersFreelancer" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="name" />
                                    <YAxis yAxisId="left" />
                                    <YAxis yAxisId="right" orientation="right" />
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <Tooltip />
                                    <Legend />
                                    <Area yAxisId="left" type="monotone" dataKey="earnings" name="Earnings (₹)" stroke="#10b981" fillOpacity={1} fill="url(#colorEarnings)" />
                                    <Area yAxisId="right" type="step" dataKey="orders" name="Orders Count" stroke="#f59e0b" fillOpacity={1} fill="url(#colorOrdersFreelancer)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 bg-white overflow-hidden">
                <div className="card-header border-bottom p-4">
                    <h5 className="fw-bold mb-0">Earnings & Orders Report</h5>
                </div>
                <div className="card-body p-4 bg-light bg-opacity-25">
                    <div className="table-responsive minimal-table-shell">
                        <table className="table minimal-table report-table mb-0">
                            <thead>
                                <tr>
                                    <th className="rounded-start">Date</th>
                                    <th>Job Details</th>
                                    <th>Status</th>
                                    <th>Amount</th>
                                    <th className="text-end rounded-end">Earnings</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fContracts.length > 0 ? fContracts.map(c => (
                                    <tr key={c._id}>
                                        <td className="fw-medium text-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div className="fw-bold text-dark">{c.job?.title || 'Unknown Job'}</div>
                                            <div className="small text-muted">{c.client?.name || 'Unknown Client'}</div>
                                        </td>
                                        <td>
                                            <span className={`badge badge-premium ${c.status === 'completed' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                                {c.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="text-amount">₹{c.amount}</td>
                                        <td className="text-end fw-bold text-success">
                                            {c.paymentStatus === 'paid' || c.status === 'completed' ? (
                                                <span className="d-flex align-items-center justify-content-end gap-1">
                                                     + ₹{c.amount}
                                                </span>
                                            ) : (
                                                <span className="text-warning">Pending</span>
                                            )}
                                        </td>
                                    </tr>
                                )) : <tr><td colSpan="5" className="text-center py-5 text-muted bg-white rounded-4">No report history available for this period.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
        </div>
    );
};

export default FreelancerReports;
