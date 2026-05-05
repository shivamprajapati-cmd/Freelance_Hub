import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useLocation } from 'react-router-dom';
import { FaUser, FaStar, FaCode, FaAward, FaSearch, FaFilter } from 'react-icons/fa';

const FreelancerListing = () => {
    const { search } = useLocation();
    const queryParams = new URLSearchParams(search);
    const initialSearch = queryParams.get('search') || queryParams.get('category') || '';

    const [freelancers, setFreelancers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(initialSearch);

    useEffect(() => {
        const fetchFreelancers = async () => {
            try {
                const { data } = await axios.get('/api/profiles/freelancers');
                setFreelancers(data);
            } catch (error) {
                console.error('Error fetching freelancers:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchFreelancers();
    }, []);

    const filteredFreelancers = freelancers.filter(f =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.profile?.skills?.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container py-5">
            <div className="text-center mb-5">
                <h1 className="fw-bold">Browse Expert Talent</h1>
                <p className="text-muted lead">Find the best freelancers with verified skills and top ratings.</p>
            </div>

            {/* Search & Filter Bar */}
            <div className="row justify-content-center mb-5">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm p-2 rounded-pill bg-white">
                        <div className="d-flex align-items-center px-3">
                            <FaSearch className="text-muted me-3" />
                            <input
                                type="text"
                                className="form-control border-0 shadow-none py-2"
                                placeholder="Search by name or skills (e.g. React, UI Design)..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button className="btn btn-primary rounded-pill px-4 fw-bold">Search</button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {filteredFreelancers.length > 0 ? filteredFreelancers.map(f => (
                    <div className="col-md-4 col-sm-6" key={f._id}>
                        <div className="card border-0 shadow-sm rounded-4 h-100 p-4 hover-shadow transition-all border-top border-5 border-primary">
                            <div className="text-center mb-4">
                                <div className="avatar-placeholder mx-auto mb-3 bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center rounded-circle border border-5 border-white shadow-sm" style={{ width: '90px', height: '90px' }}>
                                    <img
                                        src={f.profile?.profileImage || `https://ui-avatars.com/api/?name=${f.name}&background=4f46e5&color=fff&size=100`}
                                        alt={f.name}
                                        className="rounded-circle w-100 h-100 object-fit-cover shadow-sm border border-2 border-white"
                                    />
                                </div>
                                <h5 className="fw-bold mb-1">{f.name}</h5>
                                <div className="d-flex justify-content-center gap-1 text-warning mb-2">
                                    <FaStar /> <span className="text-dark fw-bold small">{f.avgRating || '5.0'}</span>
                                    <span className="text-muted small ms-1">({f.reviewCount || 0} Reviews)</span>
                                </div>
                            </div>

                            <div className="mb-4">
                                <div className="d-flex flex-wrap gap-1 justify-content-center">
                                    {(f.profile?.skills || ['Digital Pro', 'Expert']).slice(0, 3).map((skill, index) => (
                                        <span key={index} className="badge bg-light text-primary border px-2 py-1 rounded-pill small">
                                            {skill}
                                        </span>
                                    ))}
                                    {f.profile?.skills?.length > 3 && <span className="text-muted small">+{f.profile.skills.length - 3}</span>}
                                </div>
                            </div>

                            <div className="mt-auto pt-3 border-top">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div className="small text-muted">Hourly Rate</div>
                                    <div className="fw-bold text-dark">₹{f.profile?.hourlyRate || '45'}/hr</div>
                                </div>
                                <Link to={`/profile/${f._id}`} className="btn btn-outline-primary btn-sm w-100 fw-bold rounded-pill py-2">View Profile & Hire</Link>
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="col-12 text-center py-5">
                        <div className="bg-light p-5 rounded-4 border-2 border-dashed">
                            <p className="text-muted lead mb-0">No freelancers found matching your search.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FreelancerListing;
