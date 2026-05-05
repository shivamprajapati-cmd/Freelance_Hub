import React from 'react';
import { FaShieldAlt, FaLock, FaUserSecret, FaDatabase, FaCookieBite } from 'react-icons/fa';

const PrivacyPolicy = () => {
    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="text-center mb-5">
                        <div className="display-4 text-primary mb-3"><FaShieldAlt /></div>
                        <h1 className="fw-bold display-5 mb-3">Privacy Policy</h1>
                        <p className="lead text-muted max-w-2xl mx-auto">Protecting your data is our top priority. Learn how we collect, use, and safeguard your personal information when you use FreelanceHub.</p>
                    </div>

                    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
                        <div className="mb-5">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaUserSecret /></span>
                                1. Information We Collect
                            </h3>
                            <p className="text-secondary lh-lg mb-3">
                                We collect information that you provide directly to us when you create an account, update your profile, post a job, submit a proposal, or communicate with other users. This may include:
                            </p>
                            <ul className="text-secondary lh-lg mb-0 list-group list-group-flush border-0">
                                <li className="list-group-item bg-transparent border-light py-2 px-0 d-flex align-items-baseline gap-2">
                                    <div className="text-primary rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary-color)' }}></div>
                                    <span className="opacity-75"><strong>Personal Information:</strong> Name, email address, phone number, and location.</span>
                                </li>
                                <li className="list-group-item bg-transparent border-light py-2 px-0 d-flex align-items-baseline gap-2">
                                    <div className="text-primary rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary-color)' }}></div>
                                    <span className="opacity-75"><strong>Professional Information:</strong> Resume, portfolio, skills, and work history.</span>
                                </li>
                                <li className="list-group-item bg-transparent border-0 py-2 px-0 d-flex align-items-baseline gap-2">
                                    <div className="text-primary rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary-color)' }}></div>
                                    <span className="opacity-75"><strong>Payment Information:</strong> Bank details or billing information for processing transactions securely.</span>
                                </li>
                            </ul>
                        </div>

                        <div className="mb-5">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaDatabase /></span>
                                2. How We Use Your Information
                            </h3>
                            <p className="text-secondary lh-lg mb-0 opacity-75">
                                We use the information we collect to provide, maintain, and improve our services. This includes facilitating communication between clients and freelancers, processing payments, settling disputes, and personalizing your experience on the platform. We strictly do not sell your personal data to third parties.
                            </p>
                        </div>

                        <div className="mb-5">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaLock /></span>
                                3. Data Security
                            </h3>
                            <p className="text-secondary lh-lg mb-0 opacity-75">
                                We implement rigorous security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. This includes encryption of sensitive data, secure server hosting, and regular security audits. However, please be aware that no transmission of data over the internet is completely secure.
                            </p>
                        </div>

                        <div className="mb-0">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaCookieBite /></span>
                                4. Cookies and Tracking
                            </h3>
                            <p className="text-secondary lh-lg mb-0 opacity-75">
                                We use cookies and similar tracking technologies to track activity on our platform and hold certain information. They help us understand user behavior, remember your preferences, and improve platform performance. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
                            </p>
                        </div>

                    </div>

                    <div className="text-center mt-5 text-muted small opacity-50">
                        Last Updated: October 2023. If you have any questions regarding this policy, please contact our support team.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
