import React from 'react';
import { FaGavel, FaHandshake, FaExclamationTriangle, FaRegCopyright } from 'react-icons/fa';

const TermsOfService = () => {
    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="text-center mb-5">
                        <div className="display-4 text-primary mb-3"><FaGavel /></div>
                        <h1 className="fw-bold display-5 mb-3">Terms of Service</h1>
                        <p className="lead text-muted max-w-2xl mx-auto">Please read these terms carefully before using FreelanceHub. By accessing our platform, you agree to be bound by these conditions.</p>
                    </div>

                    <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
                        <div className="mb-5">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaHandshake /></span>
                                1. User Agreement
                            </h3>
                            <p className="text-secondary lh-lg mb-0 opacity-75">
                                Welcome to FreelanceHub! These Terms of Service govern your use of our website and services. By registering for an account, you represent that you are at least 18 years old and have the legal capacity to enter into a binding agreement. You agree to provide accurate and complete information during registration and keep your account details updated.
                            </p>
                        </div>

                        <div className="mb-5">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaExclamationTriangle /></span>
                                2. Platform Rules & Conduct
                            </h3>
                            <p className="text-secondary lh-lg mb-3">
                                Users agree to use the platform respectfully and professionally. The following actions are strictly prohibited:
                            </p>
                            <ul className="text-secondary lh-lg mb-0 list-group list-group-flush border-0">
                                <li className="list-group-item bg-transparent border-light py-2 px-0 d-flex align-items-baseline gap-2">
                                    <div className="text-primary rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary-color)' }}></div>
                                    <span className="opacity-75">Providing false, misleading, or deceptive information.</span>
                                </li>
                                <li className="list-group-item bg-transparent border-light py-2 px-0 d-flex align-items-baseline gap-2">
                                    <div className="text-primary rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary-color)' }}></div>
                                    <span className="opacity-75">Bypassing the platform to negotiate payments or contracts externally.</span>
                                </li>
                                <li className="list-group-item bg-transparent border-0 py-2 px-0 d-flex align-items-baseline gap-2">
                                    <div className="text-primary rounded-circle" style={{ width: '6px', height: '6px', backgroundColor: 'var(--primary-color)' }}></div>
                                    <span className="opacity-75">Engaging in harassment, hate speech, or sharing inappropriate content.</span>
                                </li>
                            </ul>
                        </div>

                        <div className="mb-5">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaRegCopyright /></span>
                                3. Intellectual Property
                            </h3>
                            <p className="text-secondary lh-lg mb-0 opacity-75">
                                Upon full payment for a project, the intellectual property rights of the completed work generally transfer from the freelancer to the client, unless otherwise agreed upon in writing. FreelanceHub retains all rights to the platform's design, code, logo, and original content.
                            </p>
                        </div>

                        <div className="mb-0">
                            <h3 className="fw-bold mb-3 d-flex align-items-center gap-3">
                                <span className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle fs-5 d-flex"><FaGavel /></span>
                                4. Dispute Resolution
                            </h3>
                            <p className="text-secondary lh-lg mb-0 opacity-75">
                                In the event of a dispute between a client and a freelancer, both parties are encouraged to communicate to seek an amicable resolution. If unresolved, FreelanceHub provides an arbitration service to review the project terms, communications, and deliverables to make a binding final decision.
                            </p>
                        </div>

                    </div>

                    <div className="text-center mt-5 text-muted small opacity-50">
                        Last Updated: October 2023. Continuing to use the platform signifies your acceptance of these terms.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
