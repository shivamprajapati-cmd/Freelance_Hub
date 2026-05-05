import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaCreditCard, FaHistory, FaCheckCircle, FaExclamationTriangle, FaMobileAlt, FaUniversity, FaPaypal, FaLock, FaFileDownload } from 'react-icons/fa';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast } from 'sonner';

const Payments = () => {
    const { user } = useContext(AuthContext);

    const generateReceiptPDF = (p) => {
        const doc = new jsPDF();

        // --- Header Section ---
        doc.setFillColor(248, 249, 250);
        doc.rect(0, 0, 210, 40, 'F');

        doc.setFontSize(24);
        doc.setTextColor(79, 70, 229); // Brand Indigo
        doc.setFont("helvetica", "bold");
        doc.text("FREELANCE DIGITAL HUB", 14, 25);

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("Premium Digital Workspace for Excellence", 14, 32);

        doc.setFontSize(18);
        doc.setTextColor(33, 37, 41);
        doc.text("PAYMENT RECEIPT", 140, 25);

        // --- Info Section ---
        doc.line(14, 45, 196, 45);

        doc.setFontSize(10);
        doc.setTextColor(0);

        // Left Column
        doc.setFont("helvetica", "bold"); doc.text("Payer Details:", 14, 55);
        doc.setFont("helvetica", "normal"); doc.text(`${p.billingDetails?.name || p.client?.name || 'N/A'}`, 14, 60);
        doc.text(`${p.billingDetails?.email || 'N/A'}`, 14, 65);
        doc.text(`${p.billingDetails?.country || 'India'}`, 14, 70);

        // Right Column
        doc.setFont("helvetica", "bold"); doc.text("Receipt Info:", 140, 55);
        doc.setFont("helvetica", "normal");
        doc.text(`ID: ${p.transactionId}`, 140, 60);
        doc.text(`Date: ${new Date(p.createdAt).toLocaleDateString()}`, 140, 65);
        doc.text(`Method: ${p.paymentMethod}`, 140, 70);

        // --- Transaction Table ---
        autoTable(doc, {
            startY: 85,
            head: [['Description', 'Project ID', 'Amount (INR)']],
            body: [
                [
                    { content: `${p.contract?.job?.title || 'Freelance Services'}\nCollaborative digital asset creation`, styles: { minCellHeight: 20 } },
                    p.contract?.job?.jobId || p.contract?.job?._id?.slice(-6) || 'N/A',
                    `₹${p.amount.toLocaleString()}`
                ]
            ],
            foot: [
                ['', 'Total Paid', { content: `₹${p.amount.toLocaleString()}`, styles: { fontStyle: 'bold', textColor: [79, 70, 229] } }]
            ],
            theme: 'grid',
            headStyles: { fillColor: [79, 70, 229], textColor: 255 },
            footStyles: { fillColor: [248, 249, 250], textColor: 0 },
            margin: { top: 85 }
        });

        // --- Payout Info (For Transparency) ---
        const finalY = doc.lastAutoTable.finalY || 150;

        if (p.payoutDetails) {
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text("PAYEE DISBURSEMENT", 14, finalY + 15);
            doc.line(14, finalY + 17, 70, finalY + 17);

            doc.setFontSize(9);
            doc.setFont("helvetica", "normal");
            doc.text(`Beneficiary: ${p.freelancer?.name}`, 14, finalY + 23);
            if (user.role === 'freelancer') {
                doc.text(`Account/UPI: ${p.payoutDetails.accountNumber || p.payoutDetails.upiId || 'N/A'}`, 14, finalY + 28);
                doc.text(`Net Received: ₹${p.netAmount.toLocaleString()}`, 14, finalY + 33);
            } else {
                doc.text(`Funding status: Disbursed to Freelancer Profile Bank`, 14, finalY + 28);
            }
        }

        // --- Footer ---
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text("This document serves as proof of payment and is computer-generated.", 105, 280, { align: "center" });
        doc.text("© 2026 Freelance Digital Hub. All Rights Reserved.", 105, 285, { align: "center" });

        doc.save(`Receipt_${p.transactionId.slice(-6)}.pdf`);
    };
    const [payments, setPayments] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [activeTab, setActiveTab] = useState('history');
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [upiId, setUpiId] = useState('');
    const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });
    const [bank, setBank] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const fetchPaymentData = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data: paymentData } = await axios.get('/api/payments/my-payments', config);
                setPayments(paymentData);

                if (user.role === 'client') {
                    const { data: contractData } = await axios.get('/api/contracts', config);
                    setContracts(contractData.filter(c => c.paymentStatus === 'unpaid'));
                }
            } catch (error) {
                console.error('Error fetching payments:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPaymentData();
    }, [user.token, user.role]);

    const handlePay = async (contractId, amount) => {
        // Validation
        if (paymentMethod === 'upi') {
            const upiRegex = /^[\w.-]+@[\w.-]+$/;
            if (!upiId) return toast.error('Please enter UPI ID');
            if (!upiRegex.test(upiId)) return toast.error('Please enter a valid UPI ID (e.g. user@okaxis)');
        }

        if (paymentMethod === 'card') {
            if (!cardDetails.number || cardDetails.number.length < 16) return toast.error('Please enter a valid 16-digit card number');
            if (!cardDetails.expiry || !cardDetails.expiry.includes('/')) return toast.error('Please enter expiry in MM/YY format');
            if (!cardDetails.cvv || cardDetails.cvv.length < 3) return toast.error('Please enter a valid CVV');
        }

        if (paymentMethod === 'netbanking' && !bank) return toast.error('Please select a bank');

        if (!window.confirm(`Confirm payment of ₹${amount}?`)) return;

        setProcessing(true);
        try {
            const methodLabel = paymentMethod === 'upi' ? `UPI (${upiId})` :
                paymentMethod === 'card' ? `Card (****${cardDetails.number.slice(-4)})` :
                    `Net Banking (${bank})`;

            await axios.post('/api/payments', {
                contractId,
                amount,
                paymentMethod: methodLabel,
                billingDetails: {
                    email: user.email,
                    name: user.name,
                    date: new Date().toISOString()
                }
            }, {
                headers: { Authorization: `Bearer ${user.token}` }
            });

            setShowSuccess(true);
            setTimeout(() => {
                window.location.reload();
            }, 2500);
        } catch (error) {
            console.error('Payment Error:', error);
            toast.error(error.response?.data?.message || 'Payment processing failed.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container py-4">
            <h1 className="fw-bold mb-4">Payments & Billing</h1>

            <div className="row">
                <div className="col-lg-12">
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
                        <div className="card-header bg-white border-bottom p-0">
                            <ul className="nav nav-pills p-3 gap-2">
                                <li className="nav-item">
                                    <button className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'history' ? 'active shadow-sm' : ''}`} onClick={() => setActiveTab('history')}>
                                        <FaHistory className="me-2" /> Payment History
                                    </button>
                                </li>
                                {user.role === 'client' && (
                                    <li className="nav-item">
                                        <button className={`nav-link rounded-pill px-4 fw-semibold ${activeTab === 'pending' ? 'active shadow-sm' : ''}`} onClick={() => setActiveTab('pending')}>
                                            <FaCreditCard className="me-2" /> Pending Payments
                                        </button>
                                    </li>
                                )}
                            </ul>
                        </div>
                        <div className="card-body p-4">
                            {activeTab === 'history' ? (
                                <div className="table-responsive">
                                    <table className="table align-middle">
                                        <thead className="text-muted">
                                            <tr>
                                                <th>Date</th>
                                                <th>Transaction ID</th>
                                                <th>{user.role === 'client' ? 'Paid To' : 'Received From'}</th>
                                                <th>{user.role === 'client' ? 'Amount' : 'Net Amount'}</th>
                                                <th>Method</th>
                                                <th>Status</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {payments.length > 0 ? payments.map(p => (
                                                <tr key={p._id}>
                                                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                                                    <td className="text-uppercase font-monospace small">{p.transactionId}</td>
                                                    <td>{user.role === 'client' ? p.freelancer?.name : p.client?.name}</td>
                                                    <td>
                                                        <div className="fw-bold text-dark">₹{user.role === 'client' ? p.amount : p.netAmount}</div>
                                                        {user.role === 'freelancer' && p.platformFee > 0 && <div className="small text-muted">Fee: ₹{p.platformFee}</div>}
                                                    </td>
                                                    <td className="small text-muted">{p.paymentMethod}</td>
                                                    <td>
                                                        <span className={`badge ${p.status === 'completed' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'} px-3 py-2 rounded-pill`}>
                                                            <FaCheckCircle className="me-1" /> {p.status}
                                                        </span>
                                                        {p.payoutStatus === 'completed' && user.role === 'freelancer' && (
                                                            <div className="mt-1 small text-success opacity-75" style={{ fontSize: '0.65rem' }}>
                                                                Forwarded to {p.payoutDetails?.upiId ? 'UPI' : (p.payoutDetails?.bankName || 'Bank')}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <button
                                                            className="btn btn-sm btn-outline-success rounded-pill px-3 d-flex align-items-center gap-2"
                                                            onClick={() => generateReceiptPDF(p)}
                                                        >
                                                            <FaFileDownload /> Receipt
                                                        </button>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="7" className="text-center py-5 text-muted">No transactions found.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="pending-payments">
                                    {contracts.length > 0 ? (
                                        <div className="row g-4">
                                            <div className="col-lg-7">
                                                {contracts.map(c => (
                                                    <div key={c._id} className="card border-0 shadow-sm mb-3 p-4 rounded-4 bg-white">
                                                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                                                            <div className="flex-grow-1">
                                                                <div className="d-flex align-items-center gap-2 mb-2">
                                                                    <span className="badge bg-primary-subtle text-primary rounded-pill px-3">Pending Payment</span>
                                                                    <span className="text-muted small">• Job ID: {c.job?.jobId || c.job?._id?.slice(-6)}</span>
                                                                </div>
                                                                <h5 className="fw-bold mb-1">{c.job?.title}</h5>
                                                                <p className="mb-0 text-muted small">Service by: <span className="fw-bold text-dark">{c.freelancer?.name}</span></p>

                                                                <div className="mt-3 p-3 bg-light rounded-3 d-inline-block min-w-200">
                                                                    <div className="d-flex justify-content-between mb-1 small text-dark">
                                                                        <span>Subtotal:</span>
                                                                        <span>₹{c.amount}</span>
                                                                    </div>
                                                                    <div className="d-flex justify-content-between mb-1 small text-success">
                                                                        <span>Processing:</span>
                                                                        <span>Instant</span>
                                                                    </div>
                                                                    <hr className="my-2" />
                                                                    <div className="d-flex justify-content-between fw-bold">
                                                                        <span>Total:</span>
                                                                        <span className="text-primary">₹{c.amount}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="text-end">
                                                                <button
                                                                    className="btn btn-primary px-4 py-2 fw-bold shadow-sm rounded-pill"
                                                                    disabled={processing}
                                                                    onClick={() => handlePay(c._id, c.amount)}
                                                                >
                                                                    {processing ? 'Processing...' : 'Pay Now'}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="col-lg-5">
                                                <div className="card border-0 shadow-sm rounded-4 p-4 bg-light">
                                                    <h5 className="fw-bold mb-4">Select Payment Method</h5>
                                                    <div className="d-flex flex-column gap-3">
                                                        <div className={`form-check card-select p-3 border rounded-3 d-flex flex-column gap-2 ${paymentMethod === 'upi' ? 'border-primary bg-white' : 'bg-white opacity-75'}`} onClick={() => setPaymentMethod('upi')}>
                                                            <div className="d-flex align-items-center gap-3 w-100">
                                                                <input className="form-check-input ms-0" type="radio" name="payMethod" id="upi" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} />
                                                                <label className="form-check-label w-100 d-flex justify-content-between align-items-center cursor-pointer" htmlFor="upi">
                                                                    <div>
                                                                        <div className="fw-bold">UPI Payment</div>
                                                                        <div className="small text-muted">PhonePe, GPay, Paytm</div>
                                                                    </div>
                                                                    <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg" height="15" alt="UPI" />
                                                                </label>
                                                            </div>
                                                            {paymentMethod === 'upi' && (
                                                                <div className="mt-2 animate__animated animate__fadeIn">
                                                                    <input type="text" className="form-control form-control-sm" placeholder="e.g. user@okaxis" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className={`form-check card-select p-3 border rounded-3 d-flex flex-column gap-2 ${paymentMethod === 'card' ? 'border-primary bg-white' : 'bg-white opacity-75'}`} onClick={() => setPaymentMethod('card')}>
                                                            <div className="d-flex align-items-center gap-3 w-100">
                                                                <input className="form-check-input ms-0" type="radio" name="payMethod" id="card" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                                                                <label className="form-check-label w-100 d-flex justify-content-between align-items-center cursor-pointer" htmlFor="card">
                                                                    <div>
                                                                        <div className="fw-bold">Credit / Debit Card</div>
                                                                        <div className="small text-muted">Visa, Mastercard, RuPay</div>
                                                                    </div>
                                                                    <FaCreditCard className="text-muted" size={20} />
                                                                </label>
                                                            </div>
                                                            {paymentMethod === 'card' && (
                                                                <div className="mt-2 animate__animated animate__fadeIn d-flex flex-column gap-2">
                                                                    <input type="text" className="form-control form-control-sm" placeholder="Card Number" value={cardDetails.number} onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })} />
                                                                    <div className="d-flex gap-2">
                                                                        <input type="text" className="form-control form-control-sm" placeholder="MM/YY" value={cardDetails.expiry} onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })} />
                                                                        <input type="text" className="form-control form-control-sm" placeholder="CVV" value={cardDetails.cvv} onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })} />
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className={`form-check card-select p-3 border rounded-3 d-flex flex-column gap-2 ${paymentMethod === 'netbanking' ? 'border-primary bg-white' : 'bg-white opacity-75'}`} onClick={() => setPaymentMethod('netbanking')}>
                                                            <div className="d-flex align-items-center gap-3 w-100">
                                                                <input className="form-check-input ms-0" type="radio" name="payMethod" id="netbanking" checked={paymentMethod === 'netbanking'} onChange={() => setPaymentMethod('netbanking')} />
                                                                <label className="form-check-label w-100 d-flex justify-content-between align-items-center cursor-pointer" htmlFor="netbanking">
                                                                    <div>
                                                                        <div className="fw-bold">Net Banking</div>
                                                                        <div className="small text-muted">All major Indian banks</div>
                                                                    </div>
                                                                    <FaUniversity className="text-muted" size={20} />
                                                                </label>
                                                            </div>
                                                            {paymentMethod === 'netbanking' && (
                                                                <div className="mt-2 animate__animated animate__fadeIn">
                                                                    <select className="form-select form-select-sm" value={bank} onChange={(e) => setBank(e.target.value)}>
                                                                        <option value="">Select Bank</option>
                                                                        <option value="SBI">State Bank of India</option>
                                                                        <option value="HDFC">HDFC Bank</option>
                                                                        <option value="ICICI">ICICI Bank</option>
                                                                        <option value="Axis">Axis Bank</option>
                                                                    </select>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <h5 className="fw-bold mb-4 mt-4">Billing Information</h5>
                                                    <div className="card border p-3 rounded-4 bg-white">
                                                        <div className="mb-3">
                                                            <label className="form-label small fw-bold text-muted mb-1">Billing Name</label>
                                                            <input type="text" className="form-control form-control-sm border-0 bg-light" value={user.name} readOnly />
                                                        </div>
                                                        <div className="mb-0">
                                                            <label className="form-label small fw-bold text-muted mb-1">Billing Email</label>
                                                            <input type="text" className="form-control form-control-sm border-0 bg-light" value={user.email} readOnly />
                                                        </div>
                                                    </div>

                                                    <div className="alert alert-info mt-4 small border-0 rounded-4">
                                                        <FaLock className="me-2 text-info" /> Your transaction is secured with 256-bit encryption.
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-5 text-muted">
                                            <FaExclamationTriangle size={40} className="mb-3 opacity-25" />
                                            <p>No pending payments at the moment.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Animation Modal */}
            {
                showSuccess && (
                    <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(255,255,255,0.9)', zIndex: 9999 }}>
                        <div className="text-center animate__animated animate__zoomIn">
                            <div className="mb-4">
                                <FaCheckCircle className="text-success" size={100} />
                            </div>
                            <h2 className="fw-bold text-dark">Payment Received!</h2>
                            <p className="text-muted">Your transaction was successful.</p>
                            <div className="mt-4">
                                <div className="spinner-border text-success spinner-border-sm"></div>
                                <span className="ms-3 text-muted">Redirecting...</span>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default Payments;
