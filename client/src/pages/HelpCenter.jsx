import React, { useState } from 'react';
import { FaSearch, FaUserTie, FaLaptopCode, FaMoneyBillWave, FaShieldAlt, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const HelpCenter = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [openFaq, setOpenFaq] = useState(null);

    const categories = [
        { id: 1, title: 'For Clients', icon: <FaUserTie />, description: 'Learn how to post jobs, hire, and manage talent.' },
        { id: 2, title: 'For Freelancers', icon: <FaLaptopCode />, description: 'Tips on finding work, submitting proposals, and getting paid.' },
        { id: 3, title: 'Payments & Fees', icon: <FaMoneyBillWave />, description: 'Understand how billing, invoicing, and earnings work.' },
        { id: 4, title: 'Trust & Safety', icon: <FaShieldAlt />, description: 'Read regarding account security, rules, and dispute resolution.' }
    ];

    const faqs = [
        {
            id: 1,
            question: 'How do I reset my password?',
            answer: 'You can reset your password by going to the Login page and clicking on the "Forgot Password" link. Follow the instructions sent to your email to create a new password.'
        },
        {
            id: 2,
            question: 'How does the payment process work?',
            answer: 'Clients deposit funds into escrow when hiring a freelancer. Once the milestone or project is completed and approved, the funds are released to the freelancer securely.'
        },
        {
            id: 3,
            question: 'Is it free to join FreelanceHub?',
            answer: 'Yes, joining FreelanceHub is completely free. We only charge a small service fee on completed projects to help maintain the platform and provide secure payment protection.'
        },
        {
            id: 4,
            question: 'How do I resolve a dispute with a client/freelancer?',
            answer: 'If you have an issue that cannot be resolved amicably, you can use our built-in dispute resolution service. Go to the project page and click "Report Issue" to involve our mediation team.'
        }
    ];

    const toggleFaq = (id) => {
        setOpenFaq(openFaq === id ? null : id);
    };

    return (
        <div className="container py-5">
            {/* Header Section */}
            <div className="text-center mb-5 bg-primary text-white rounded-4 p-5 shadow-sm">
                <h1 className="fw-bold display-5 mb-3">How can we help you?</h1>
                <p className="lead mb-4 opacity-75">Search our knowledge base or browse categories below</p>
                <div className="row justify-content-center">
                    <div className="col-md-8 col-lg-6">
                        <div className="input-group input-group-lg bg-white rounded-pill overflow-hidden p-1">
                            <span className="input-group-text bg-transparent border-0 text-muted ps-4">
                                <FaSearch />
                            </span>
                            <input
                                type="text"
                                className="form-control border-0 shadow-none bg-transparent"
                                placeholder="Search for articles, guides..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button className="btn btn-primary rounded-pill px-4 fw-bold">Search</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Categories */}
            <div className="mb-5">
                <h3 className="fw-bold mb-4 text-center">Browse by Topic</h3>
                <div className="row g-4">
                    {categories.map(category => (
                        <div key={category.id} className="col-md-6 col-lg-3">
                            <div className="card h-100 border-0 shadow-sm rounded-4 text-center p-4 hover-elevate transition-all cursor-pointer">
                                <div className="display-4 text-primary mb-3">
                                    {category.icon}
                                </div>
                                <h5 className="fw-bold mb-2">{category.title}</h5>
                                <p className="text-muted small mb-0">{category.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* FAQs */}
            <div className="row justify-content-center mb-5">
                <div className="col-lg-8">
                    <h3 className="fw-bold mb-4 text-center">Frequently Asked Questions</h3>
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                        {faqs.map((faq, index) => (
                            <div key={faq.id} className={`border-bottom ${index === faqs.length - 1 ? 'border-0' : ''}`}>
                                <button
                                    className="w-100 text-start bg-transparent border-0 p-4 d-flex justify-content-between align-items-center fw-bold text-dark hover-bg-light transition-all"
                                    onClick={() => toggleFaq(faq.id)}
                                >
                                    <span className="fs-5">{faq.question}</span>
                                    <span className={`text-primary transition-all ${openFaq === faq.id ? 'rotate-180' : ''}`}>
                                        {openFaq === faq.id ? <FaChevronUp /> : <FaChevronDown />}
                                    </span>
                                </button>
                                <div className={`px-4 pb-4 text-secondary lh-lg ${openFaq === faq.id ? 'd-block' : 'd-none'}`}>
                                    {faq.answer}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Contact Support CTA */}
            <div className="text-center bg-light rounded-4 p-5">
                <h4 className="fw-bold mb-3">Still need help?</h4>
                <p className="text-muted mb-4">Our support team is available 24/7 to assist you with any questions.</p>
                <Link to="/contact" className="btn btn-primary btn-lg rounded-pill px-5 fw-bold shadow-sm">
                    Contact Support
                </Link>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .hover-elevate:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 20px rgba(0,0,0,0.05) !important;
                }
                .transition-all {
                    transition: all 0.3s ease;
                }
                .cursor-pointer {
                    cursor: pointer;
                }
                .hover-bg-light:hover {
                    background-color: #f8f9fa !important;
                }
            ` }} />
        </div>
    );
};

export default HelpCenter;
