import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaSearch, FaMapMarkerAlt, FaBriefcase, FaMoneyBillWave } from 'react-icons/fa';

const JobListing = () => {
    const [jobs, setJobs] = useState([]);
    const [filteredJobs, setFilteredJobs] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [minBudget, setMinBudget] = useState('');
    const [maxBudget, setMaxBudget] = useState('');
    const [sortBy, setSortBy] = useState('newest');

    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await axios.get('/api/categories');
                setCategories(data);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchJobs = async () => {
            setLoading(true);
            try {
                const queryParams = new URLSearchParams(location.search);
                const search = queryParams.get('search') || '';
                const category = queryParams.get('category') || 'All Categories';
                const min = queryParams.get('minBudget') || '';
                const max = queryParams.get('maxBudget') || '';
                const sort = queryParams.get('sort') || 'newest';

                setSearchTerm(search);
                setMinBudget(min);
                setMaxBudget(max);
                setSortBy(sort);

                const { data } = await axios.get(`/api/jobs?search=${search}&category=${category}&minBudget=${min}&maxBudget=${max}&sort=${sort}`);
                setJobs(data);
                setFilteredJobs(data.filter(job => job.status === 'open'));
            } catch (error) {
                console.error('Error fetching jobs:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, [location.search]);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleSearchSubmit = (e) => {
        if (e.key === 'Enter') {
            const queryParams = new URLSearchParams(location.search);
            queryParams.set('search', searchTerm);
            navigate(`/jobs?${queryParams.toString()}`);
        }
    };

    const handleCategoryChange = (e) => {
        const queryParams = new URLSearchParams(location.search);
        queryParams.set('category', e.target.value);
        navigate(`/jobs?${queryParams.toString()}`);
    };

    const handleFilterApply = () => {
        const queryParams = new URLSearchParams(location.search);
        if (minBudget) queryParams.set('minBudget', minBudget); else queryParams.delete('minBudget');
        if (maxBudget) queryParams.set('maxBudget', maxBudget); else queryParams.delete('maxBudget');
        queryParams.set('sort', sortBy);
        navigate(`/jobs?${queryParams.toString()}`);
    };

    const handleSortChange = (e) => {
        setSortBy(e.target.value);
        const queryParams = new URLSearchParams(location.search);
        queryParams.set('sort', e.target.value);
        navigate(`/jobs?${queryParams.toString()}`);
    };

    return (
        <div className="container py-4">
            <div className="row mb-5 mt-3">
                <div className="col-12 text-center text-lg-start">
                    <h1 className="fw-bold">Browse Projects</h1>
                    <p className="text-muted">Find the perfect job for your skills</p>
                </div>
            </div>

            <div className="row g-3 mb-4 align-items-end">
                <div className="col-lg-4">
                    <label className="form-label small fw-bold text-muted text-uppercase mb-2">Search</label>
                    <div className="input-group shadow-sm">
                        <span className="input-group-text bg-white border-end-0">
                            <FaSearch className="text-muted" />
                        </span>
                        <input
                            type="text"
                            className="form-control border-start-0"
                            placeholder="Jobs or skills..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            onKeyDown={handleSearchSubmit}
                        />
                    </div>
                </div>
                <div className="col-lg-2">
                    <label className="form-label small fw-bold text-muted text-uppercase mb-2">Category</label>
                    <select
                        className="form-select shadow-sm"
                        value={new URLSearchParams(location.search).get('category') || 'All Categories'}
                        onChange={handleCategoryChange}
                    >
                        <option>All Categories</option>
                        {categories.map(cat => (
                            <option key={cat._id} value={cat.name}>{cat.name}</option>
                        ))}
                    </select>
                </div>
                <div className="col-lg-3">
                    <label className="form-label small fw-bold text-muted text-uppercase mb-2">Budget Range (₹)</label>
                    <div className="input-group shadow-sm">
                        <input
                            type="number"
                            className="form-control"
                            placeholder="Min"
                            value={minBudget}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val === '' || parseFloat(val) >= 0) setMinBudget(val);
                            }}
                            min="0"
                        />
                        <span className="input-group-text bg-light pe-2 ps-2">-</span>
                        <input
                            type="number"
                            className="form-control"
                            placeholder="Max"
                            value={maxBudget}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val === '' || parseFloat(val) >= 0) setMaxBudget(val);
                            }}
                            min="0"
                        />
                        <button className="btn btn-primary" onClick={handleFilterApply}>Go</button>
                    </div>
                </div>
                <div className="col-lg-3">
                    <label className="form-label small fw-bold text-muted text-uppercase mb-2">Sort By</label>
                    <select
                        className="form-select shadow-sm"
                        value={sortBy}
                        onChange={handleSortChange}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="budget-desc">Highest Budget</option>
                        <option value="budget-asc">Lowest Budget</option>
                    </select>
                </div>
            </div>

            <div className="row">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                    </div>
                ) : filteredJobs.length > 0 ? (
                    filteredJobs.map((job) => (
                        <div className="col-12 mb-4" key={job._id}>
                            <div className="card border-0 shadow-sm hover-shadow transition-all rounded-4 overflow-hidden">
                                <div className="row g-0">
                                    <div className="col-md-4">
                                        <div className="h-100" style={{ minHeight: '200px' }}>
                                            <img
                                                src={job.imageUrl || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80'}
                                                alt={job.title}
                                                className="img-fluid h-100 w-100 object-fit-cover"
                                            />
                                        </div>
                                    </div>
                                    <div className="col-md-8">
                                        <div className="card-body p-4 h-100 d-flex flex-column">
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <h3 className="h4 job-title fw-bold mb-0">
                                                    <Link to={`/jobs/${job._id}`} className="text-dark text-decoration-none">{job.title}</Link>
                                                </h3>
                                                <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill fw-bold">
                                                    ₹{job.budget}
                                                </span>
                                            </div>
                                            <div className="d-flex gap-3 mb-3 text-muted small">
                                                <span><FaBriefcase className="me-1 text-primary" /> {job.category}</span>
                                                <span><FaMoneyBillWave className="me-1 text-success" /> Fixed Price</span>
                                            </div>
                                            <p className="card-text text-secondary mb-4 flex-grow-1">
                                                {job.description.length > 200 ? `${job.description.substring(0, 200)}...` : job.description}
                                            </p>
                                            <div className="d-flex flex-wrap gap-2 mb-4">
                                                {job.skillsRequired.map((skill, index) => (
                                                    <span key={index} className="badge bg-light text-dark px-2 py-1 rounded-pill small border fw-medium">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                            <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
                                                <div className="client-info d-flex align-items-center gap-2 small">
                                                    <img
                                                        src={job.client?.profileImage || `https://ui-avatars.com/api/?name=${job.client?.name}&background=f1f5f9&color=475569`}
                                                        alt="Client"
                                                        className="rounded-circle border"
                                                        width="24"
                                                        height="24"
                                                        style={{ objectFit: 'cover' }}
                                                    />
                                                    <div>
                                                        <span className="text-muted">Posted by:</span> <span className="fw-semibold">{job.client?.name || 'Anonymous Client'}</span>
                                                    </div>
                                                </div>
                                                <Link to={`/jobs/${job._id}`} className="btn btn-primary fw-bold px-4 rounded-pill">View Details</Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-12 text-center py-5">
                        <img src="https://cdn-icons-png.flaticon.com/512/7486/7486744.png" alt="No Jobs" width="80" className="mb-3 opacity-50" />
                        <h4 className="text-muted">No jobs found matching your search.</h4>
                    </div>
                )}
            </div>
        </div>
    );
};

export default JobListing;
