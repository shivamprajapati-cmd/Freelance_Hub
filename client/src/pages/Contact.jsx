import { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaPaperPlane, FaHeadset, FaEnvelope, FaQuestionCircle } from 'react-icons/fa';

const Contact = () => {
    const { user } = useContext(AuthContext);
    const [formData, setFormData] = useState({
        subject: '',
        message: ''
    });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            setError('Please login to send a message');
            return;
        }
        setSending(true);
        try {
            await axios.post('/api/admin/complaints/submit', formData, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setSent(true);
            setFormData({ subject: '', message: '' });
        } catch (err) {
            setError('Failed to send message. Please try again.');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                        <div className="row g-0">
                            <div className="col-md-5 bg-primary text-white p-5 d-flex flex-column justify-content-center">
                                <h2 className="fw-bold mb-4">Contact Support</h2>
                                <p className="opacity-75 mb-4">Have a complaint or need help? Our admin team is here for you.</p>

                                <div className="d-flex align-items-center gap-3 mb-3">
                                    <div className="bg-white bg-opacity-25 rounded-circle p-2"><FaHeadset /></div>
                                    <span>24/7 Support Desk</span>
                                </div>
                                <div className="d-flex align-items-center gap-3 mb-3">
                                    <div className="bg-white bg-opacity-25 rounded-circle p-2"><FaEnvelope /></div>
                                    <span>support@freelancehub.com</span>
                                </div>
                                <div className="d-flex align-items-center gap-3">
                                    <div className="bg-white bg-opacity-25 rounded-circle p-2"><FaQuestionCircle /></div>
                                    <span>FAQ Center</span>
                                </div>
                            </div>

                            <div className="col-md-7 p-5">
                                {sent ? (
                                    <div className="text-center py-5">
                                        <div className="display-1 text-success mb-4"><FaPaperPlane /></div>
                                        <h3 className="fw-bold">Message Sent!</h3>
                                        <p className="text-muted">Thank you for reaching out. Our team will review your message and get back to you shortly.</p>
                                        <button className="btn btn-primary px-4 rounded-pill mt-3" onClick={() => setSent(false)}>Send Another</button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit}>
                                        <h4 className="fw-bold mb-4">Send us a Message</h4>
                                        {error && <div className="alert alert-danger">{error}</div>}
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">Subject</label>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg bg-light border-0"
                                                placeholder="What is this regarding?"
                                                value={formData.subject}
                                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="mb-4">
                                            <label className="form-label fw-bold">Message</label>
                                            <textarea
                                                className="form-control form-control-lg bg-light border-0"
                                                rows="5"
                                                placeholder="Explain your issue in detail..."
                                                value={formData.message}
                                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                                required
                                            ></textarea>
                                        </div>
                                        <button type="submit" className="btn btn-primary btn-lg w-100 fw-bold rounded-pill" disabled={sending}>
                                            {sending ? 'Sending...' : 'Send Message'}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
