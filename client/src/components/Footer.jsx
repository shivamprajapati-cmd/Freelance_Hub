import { Link } from 'react-router-dom';
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn, FaGithub, FaPaperPlane } from 'react-icons/fa';
import logo from '../assets/logo.png';

const Footer = () => {
    return (
        <footer className="bg-dark text-white pt-5 pb-4 mt-5">
            <div className="container">
                <div className="row g-4 mb-5">
                    {/* Brand Section */}
                    <div className="col-lg-6 col-md-6">
                        <div className="d-flex align-items-center mb-4">
                            <div className="me-3" style={{ height: '50px', display: 'flex', alignItems: 'center' }}>
                                <img src={logo} alt="Logo" style={{ height: '100%', width: 'auto', objectFit: 'contain' }} />
                            </div>
                            <div className="d-flex flex-column">
                                <span className="lh-1 fw-bold fs-5">FreelanceHub</span>
                                <span className="lh-1 text-uppercase small opacity-75" style={{ letterSpacing: '1px' }}>Digital Hub</span>
                            </div>
                        </div>
                        <p className="text-secondary mb-4" style={{ maxWidth: '400px' }}>
                            Connecting talented freelancers with ambitious clients to build the future of digital products, one project at a time.
                        </p>
                        <div className="d-flex gap-3">
                            <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }}><FaFacebookF /></a>
                            <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }}><FaTwitter /></a>
                            <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }}><FaInstagram /></a>
                            <a href="#" className="btn btn-outline-light btn-sm rounded-circle d-flex align-items-center justify-content-center" style={{ width: '35px', height: '35px' }}><FaLinkedinIn /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="col-lg-3 col-6">
                        <h6 className="fw-bold text-uppercase mb-4" style={{ letterSpacing: '1px' }}>Platform</h6>
                        <ul className="list-unstyled d-flex flex-column gap-2 opacity-75">
                            <li><Link to="/jobs" className="text-white text-decoration-none hover-link">Browse Jobs</Link></li>
                            <li><Link to="/freelancers" className="text-white text-decoration-none hover-link">Find Talent</Link></li>
                            <li><Link to="/post-job" className="text-white text-decoration-none hover-link">Post a project</Link></li>
                            <li><Link to="/manage-gigs" className="text-white text-decoration-none hover-link">Manage Gigs</Link></li>
                        </ul>
                    </div>

                    {/* Support Links */}
                    <div className="col-lg-3 col-6">
                        <h6 className="fw-bold text-uppercase mb-4" style={{ letterSpacing: '1px' }}>Support</h6>
                        <ul className="list-unstyled d-flex flex-column gap-2 opacity-75">
                            <li><Link to="/contact" className="text-white text-decoration-none hover-link">Contact Us</Link></li>
                            <li><Link to="/help-center" className="text-white text-decoration-none hover-link">Help Center</Link></li>
                            <li><Link to="/terms-of-service" className="text-white text-decoration-none hover-link">Terms of Service</Link></li>
                            <li><Link to="/privacy-policy" className="text-white text-decoration-none hover-link">Privacy Policy</Link></li>
                        </ul>
                    </div>
                </div>

                <hr className="border-secondary opacity-25 mb-4" />

                <div className="row align-items-center">
                    <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
                        <p className="small mb-0 opacity-50">
                            &copy; {new Date().getFullYear()} Freelance Digital Hub. Built with ❤️ for the community.
                        </p>
                    </div>
                    <div className="col-md-6 text-center text-md-end">
                        <div className="d-flex gap-3 justify-content-center justify-content-md-end silver-links opacity-50 small">
                            <span>Status: Operational</span>
                            <span className="mx-2">|</span>
                            <span>Version: 2.1.0</span>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .hover-link:hover {
                    color: var(--primary-color) !important;
                    text-decoration: underline !important;
                    transition: all 0.3s ease;
                }
                footer hr {
                    border-top: 1px solid rgba(255,255,255,0.1);
                }
            ` }} />
        </footer>
    );
};

export default Footer;
