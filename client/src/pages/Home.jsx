import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import {
    FaBolt, FaShieldAlt, FaCode, FaVideo, FaMagic, FaMobileAlt, FaPenFancy, FaBullhorn,
    FaChartBar, FaDesktop, FaPenNib, FaPaintBrush, FaReact, FaNodeJs, FaDatabase, FaLayerGroup,
    FaUser, FaStar
} from 'react-icons/fa';
import '../App.css';

const Home = () => {
    const [homeContent, setHomeContent] = useState(null);
    const [featuredGigs, setFeaturedGigs] = useState([]); // New state for featured gigs
    const [searchType, setSearchType] = useState('talent'); // 'talent' or 'jobs'
    const [searchTerm, setSearchTerm] = useState('');
    const [categories, setCategories] = useState([]);
    const navigate = useNavigate();

    const handleSearchSubmit = (e) => {
        if (e) e.preventDefault();
        if (!searchTerm.trim()) return;
        const target = searchType === 'talent' ? '/freelancers' : '/jobs';
        navigate(`${target}?search=${encodeURIComponent(searchTerm)}`);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [homeRes, gigsRes, catsRes] = await Promise.all([
                    axios.get('/api/home-content'),
                    axios.get('/api/gigs'),
                    axios.get('/api/categories')
                ]);
                setHomeContent(homeRes.data);
                setFeaturedGigs(gigsRes.data.slice(0, 4)); // Show top 4 gigs
                setCategories(catsRes.data);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };
        fetchData();
    }, []);

    const staticCategories = [
        { name: 'Web Development', icon: <FaCode />, desc: 'Building high-performance web applications.', color: 'bg-green-soft' },
        { name: 'Mobile Apps', icon: <FaMobileAlt />, desc: 'Crafting native and cross-platform mobile experiences.', color: 'bg-blue-soft' },
        { name: 'UI/UX Design', icon: <FaLayerGroup />, desc: 'Seamless user interfaces and experiences.', color: 'bg-purple-soft' },
        { name: 'Video Editing', icon: <FaVideo />, desc: 'Cinematic post-production and motion graphics.', color: 'bg-orange-soft' },
        { name: 'Content Writing', icon: <FaPenFancy />, desc: 'Compelling copy and creative storytelling.', color: 'bg-green-soft' },
        { name: 'Digital Marketing', icon: <FaBullhorn />, desc: 'Strategic growth and data-driven campaigns.', color: 'bg-blue-soft' },
        { name: 'Data Analysis', icon: <FaChartBar />, desc: 'Unlocking insights from complex business data.', color: 'bg-purple-soft' },
        { name: 'Graphic Design', icon: <FaPaintBrush />, desc: 'Stunning visual assets for modern brands.', color: 'bg-orange-soft' },
        { name: 'Logo Designing', icon: <FaPenNib />, desc: 'Memorable brand identity and iconography.', color: 'bg-green-soft' },
        { name: 'Web Designing', icon: <FaDesktop />, desc: 'Aesthetic and functional modern web layouts.', color: 'bg-blue-soft' },
        { name: 'Vibe Coding', icon: <FaMagic />, desc: 'Atmospheric and creative digital experiences.', color: 'bg-purple-soft' }
    ];

    const displayCategories = categories.length > 0 ? categories.map(c => {
        const found = staticCategories.find(sc => sc.name === c.name);
        return {
            ...c,
            icon: found?.icon || <FaMagic />,
            desc: c.description || found?.desc || 'Explore expert services in this category.',
            color: found?.color || ['bg-blue-soft', 'bg-green-soft', 'bg-purple-soft', 'bg-orange-soft'][Math.floor(Math.random() * 4)]
        };
    }) : staticCategories;

    const defaultHero = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80';

    return (
        <div className="landing-page">
            {/* Premium Hero Section */}
            <section
                className="hero-premium shadow-lg"
                style={{
                    backgroundImage: `url("${homeContent?.activeHeroImage || defaultHero}")`
                }}
            >
                <div className="hero-overlay"></div>
                <div className="hero-content-wrapper">
                    <div className="container">
                        <div className="row">
                            <div className="col-12">
                                <h1 className="hero-premium-heading">
                                    <span className="text-theme-gradient">
                                        {homeContent?.heroTitle || "World's Best Digital Talent Hub for Your Projects"}
                                    </span>
                                </h1>

                                {/* Search Card */}
                                <div className="search-card-premium shadow-lg">
                                    <div className="search-toggle-group">
                                        <button
                                            className={`search-toggle-btn ${searchType === 'talent' ? 'active' : ''}`}
                                            onClick={() => setSearchType('talent')}
                                        >
                                            Find talent
                                        </button>
                                        <button
                                            className={`search-toggle-btn ${searchType === 'jobs' ? 'active' : ''}`}
                                            onClick={() => setSearchType('jobs')}
                                        >
                                            Browse jobs
                                        </button>
                                    </div>

                                    {searchType === 'talent' ? (
                                        <>
                                            <form className="search-input-wrapper" onSubmit={handleSearchSubmit}>
                                                <input
                                                    type="text"
                                                    placeholder="Search for gigs, roles, or skills"
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                />
                                                <button className="search-submit-btn" type="submit">
                                                    <FaBolt size={14} /> Search
                                                </button>
                                            </form>

                                            <div className="search-suggestions mb-4 d-flex align-items-center flex-wrap gap-2">
                                                <span className="text-white opacity-75 small me-1">Popular:</span>
                                                {displayCategories.slice(0, 4).map((cat, idx) => (
                                                    <Link
                                                        key={idx}
                                                        to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                                                        className="suggestion-link"
                                                    >
                                                        {cat.name}
                                                    </Link>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-center py-2">
                                            <p className="fs-5 text-white mb-4" style={{ fontWeight: '500', opacity: '0.8', lineHeight: '1.4' }}>
                                                Build your freelancing career on <span style={{ color: 'var(--secondary-color)' }}>Freelance Digital Hub</span>, with<br /> thousands of jobs posted every week.
                                            </p>
                                            <Link
                                                to="/jobs"
                                                className="btn fw-bold px-4 py-3 rounded-pill"
                                                style={{ backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', transition: 'all 0.3s ease' }}
                                            >
                                                Explore recently posted jobs
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-5">
                <div className="container py-5">
                    <div className="text-center mb-5 pb-3">
                        <span className="badge bg-green-soft px-3 py-2 rounded-pill text-uppercase fw-bold mb-3 tracking-wider" style={{ fontSize: '0.7rem' }}>Premium Services</span>
                        <h2 className="display-5 fw-bold mb-3 text-dark">Explore the <span className="text-theme-gradient">Marketplace</span></h2>
                        <p className="text-muted lead mx-auto" style={{ maxWidth: '600px' }}>Find the world's best talent across diverse creative and technical categories, vetted and ready to build your vision.</p>
                    </div>
                    <div className="row g-4 justify-content-center">
                        {displayCategories.map((cat, index) => (
                            <div className="col-md-3 col-6 fade-up" key={index} style={{ animationDelay: `${index * 0.05}s` }}>
                                <Link to={`/jobs?category=${encodeURIComponent(cat.name)}`} className="text-decoration-none h-100 d-block">
                                    <div className="tech-card border-0 shadow-sm transition-all h-100">
                                        <div className={`tech-icon ${cat.color} mb-3 shadow-sm`}>
                                            {cat.icon}
                                        </div>
                                        <h5 className="fw-bold mb-2 text-dark" style={{ fontSize: '1.1rem' }}>{cat.name}</h5>
                                        <p className="text-muted small mb-0 d-none d-md-block">{cat.desc}</p>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Gigs Section */}
            {featuredGigs.length > 0 && (
                <section className="py-5">
                    <div className="container py-5">
                        <div className="d-flex justify-content-between align-items-end mb-5 section-header-stack">
                            <div>
                                <h2 className="display-6 fw-bold mb-2">Popular Services</h2>
                                <p className="text-muted lead">Professional services to get your work done fast.</p>
                            </div>
                            <Link to="/freelancers" className="btn btn-outline-primary rounded-pill px-4">See More</Link>
                        </div>
                        <div className="row g-4">
                            {featuredGigs.map(gig => (
                                <div className="col-md-6 col-lg-3" key={gig._id}>
                                    <Link to={`/profile/${gig.freelancer?._id}`} className="text-decoration-none">
                                        <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden transition-all hover-lift">
                                            <img src={gig.imageUrl} className="card-img-top" alt={gig.title} style={{ height: '150px', objectFit: 'cover' }} />
                                            <div className="card-body p-3">
                                                <div className="d-flex align-items-center gap-2 mb-2">
                                                    <div className="rounded-circle overflow-hidden border shadow-sm" style={{ width: '28px', height: '28px', flexShrink: 0 }}>
                                                        <img
                                                            src={gig.freelancer?.profileImage || `https://ui-avatars.com/api/?name=${gig.freelancer?.name}&background=f3f4f6&color=4b5563`}
                                                            alt={gig.freelancer?.name}
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        />
                                                    </div>
                                                    <span className="small text-dark fw-bold">{gig.freelancer?.name}</span>
                                                </div>
                                                <h6 className="fw-bold mb-2 text-dark line-clamp-2" style={{ fontSize: '0.9rem', height: '2.5rem' }}>{gig.title}</h6>
                                                <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                                                    <div className="d-flex flex-column">
                                                        <div className="text-muted small mb-1">
                                                            <FaStar className="text-warning me-1" /> 5.0
                                                        </div>
                                                        <span className="badge bg-light text-secondary border fw-normal" style={{ fontSize: '0.7rem' }}>
                                                            {gig.category}
                                                        </span>
                                                    </div>
                                                    <div className="fw-bold text-success">From ₹{gig.price}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Key Features */}
            <section className="py-5">
                <div className="container py-5">
                    <div className="row align-items-center">
                        <div className="col-lg-6 mb-5 mb-lg-0">
                            <h2 className="fw-bold mb-4">Why choose <span style={{ color: 'var(--primary-color)' }}>Freelance </span><span style={{ color: 'var(--secondary-color)' }}>Digital Hub</span>?</h2>
                            <div className="d-flex gap-4 mb-4">
                                <div className="icon-box bg-blue-soft p-3 rounded-circle h-100">
                                    <FaBolt size={24} />
                                </div>
                                <div>
                                    <h5 className="fw-bold">Lightning Fast</h5>
                                    <p className="text-muted">Proposals and hires happening in seconds, not hours.</p>
                                </div>
                            </div>
                            <div className="d-flex gap-4">
                                <div className="icon-box bg-green-soft p-3 rounded-circle h-100">
                                    <FaShieldAlt size={24} />
                                </div>
                                <div>
                                    <h5 className="fw-bold">Secured Payments</h5>
                                    <p className="text-muted">Built-in escrow and contract management for peace of mind.</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-5 offset-lg-1">
                            <div className="p-5 bg-light rounded-5 text-center shadow-sm">
                                <h3 className="fw-bold mb-3">Ready to start?</h3>
                                <p className="text-muted mb-4">Join thousands of freelancers and clients today.</p>
                                <Link to="/register" className="minimal-btn btn-blue w-100 text-decoration-none d-block">Create Your Account</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Simple Footer */}
            <footer className="py-5 border-top">
                <div className="container text-center">
                    <p className="text-muted mb-0 small">© 2026 Freelance Digital Hub. Empowering your digital journey.</p>
                </div>
            </footer>
        </div >
    );
};

export default Home;
