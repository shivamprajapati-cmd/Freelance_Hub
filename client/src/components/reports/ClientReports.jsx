import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { FaFileInvoice, FaStar, FaHistory, FaFilter } from 'react-icons/fa';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';
import { AuthContext } from '../../context/AuthContext';

const ClientReports = () => {
    const { user } = useContext(AuthContext);
    const [data, setData] = useState({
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
            const res = await axios.get('/api/reports/client', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setData(res.data);
        } catch (error) {
            console.error('Error fetching client reports:', error);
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
    const totalSpent = fContracts.filter(c => c.paymentStatus === 'paid').reduce((a, b) => a + b.amount, 0);

    // Prepare chart data
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    // Monthly Expenditure Trend (Last 6 Months)
    const getExpenditureData = () => {
        const trendData = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            trendData.push({
                name: monthNames[d.getMonth()],
                expenses: 0,
                month: d.getMonth(),
                year: d.getFullYear()
            });
        }
        
        fContracts.forEach(c => {
            const date = new Date(c.createdAt);
            const dataPoint = trendData.find(t => t.month === date.getMonth() && t.year === date.getFullYear());
            if (dataPoint) {
                dataPoint.expenses += c.amount || 0;
            }
        });
        return trendData;
    };

    // Project Status Distribution
    const statusColors = {'completed': '#00C49F', 'in-progress': '#FFBB28', 'active': '#0088FE'};
    const getStatusDistribution = () => {
        const statuses = { 'completed': 0, 'active': 0, 'in-progress': 0 };
        fContracts.forEach(c => {
            if (statuses[c.status] !== undefined) statuses[c.status]++;
            else statuses[c.status] = 1;
        });
        return Object.keys(statuses).map(key => ({ name: key.toUpperCase(), value: statuses[key] })).filter(s => s.value > 0);
    };

    const expenditureData = getExpenditureData();
    const statusData = getStatusDistribution();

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
                <div className="col-md-4">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-primary border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-primary-subtle p-3 me-3 text-primary icon-label-wrapper">
                                <FaHistory size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Total Orders</h6>
                                <h3 className="mb-0 fw-bold">{Math.max(0, fContracts.length)}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-warning border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-warning-subtle p-3 me-3 text-warning icon-label-wrapper">
                                <FaFileInvoice size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">Total Spent</h6>
                                <h3 className="mb-0 fw-bold text-success">₹{totalSpent > 0 ? totalSpent : fContracts.reduce((a,b)=>a+b.amount,0)}</h3>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card minimal-surface minimal-stat-card shadow-sm border-0 rounded-4 h-100 bg-white border-start border-success border-4 report-card">
                        <div className="card-body d-flex align-items-center p-4">
                            <div className="rounded-4 bg-success-subtle p-3 me-3 text-success icon-label-wrapper">
                                <FaStar size={24} />
                            </div>
                            <div>
                                <h6 className="text-muted fw-bold mb-1 small uppercase tracking-wider">My Reviews</h6>
                                <h3 className="mb-0 fw-bold">{data.reviews?.length || 0}</h3>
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
                            <h5 className="fw-bold mb-0">Monthly Expenditure</h5>
                        </div>
                        <div className="card-body p-4" style={{ height: '350px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={expenditureData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip cursor={{fill: 'transparent'}}/>
                                    <Legend />
                                    <Bar dataKey="expenses" name="Expenditure (₹)" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4">
                    <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 h-100 bg-white">
                        <div className="card-header border-bottom p-4">
                            <h5 className="fw-bold mb-0">Project Status</h5>
                        </div>
                        <div className="card-body p-4 d-flex justify-content-center align-items-center" style={{ height: '350px' }}>
                            {statusData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {statusData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={statusColors[entry.name.toLowerCase()] || '#8884d8'} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="text-muted">No projects available</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="card minimal-surface border-0 shadow-sm rounded-4 mb-4 bg-white overflow-hidden">
                <div className="card-header border-bottom p-4">
                    <h5 className="fw-bold mb-0">Order History</h5>
                </div>
                <div className="card-body p-4 bg-light bg-opacity-25">
                    <div className="table-responsive minimal-table-shell">
                        <table className="table minimal-table report-table mb-0">
                            <thead>
                                <tr>
                                    <th className="rounded-start">Date</th>
                                    <th>Project Title</th>
                                    <th>Amount</th>
                                    <th className="text-end rounded-end">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fContracts.length > 0 ? fContracts.map(c => (
                                    <tr key={c._id}>
                                        <td className="fw-medium text-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                                        <td className="fw-bold text-dark">{c.job?.title || 'Unknown Job'}</td>
                                        <td className="text-amount text-success">₹{c.amount}</td>
                                        <td className="text-end">
                                            <span className={`badge badge-premium ${c.status === 'completed' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                                {c.status.toUpperCase()}
                                            </span>
                                        </td>
                                    </tr>
                                )) : <tr><td colSpan="4" className="text-center py-5 text-muted bg-white rounded-4">No order history available for this period.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default ClientReports;
