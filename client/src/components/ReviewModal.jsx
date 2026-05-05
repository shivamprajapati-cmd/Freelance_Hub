import { useState } from 'react';
import axios from 'axios';
import { FaStar } from 'react-icons/fa';

const ReviewModal = ({ isOpen, onClose, jobId, freelancerId, freelancerName, token, onReviewSubmitted }) => {
    const [rating, setRating] = useState(5);
    const [hover, setHover] = useState(null);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await axios.post('/api/reviews', {
                jobId,
                freelancerId,
                rating,
                comment
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Review submitted successfully!');
            onReviewSubmitted();
            onClose();
        } catch (error) {
            alert('Failed to submit review.');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 rounded-4 shadow-lg">
                    <div className="modal-header border-0 pb-0">
                        <h5 className="modal-title fw-bold">Rate {freelancerName}</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body py-4 text-center">
                            <p className="text-muted mb-4">How was your experience working on this project?</p>

                            <div className="d-flex justify-content-center gap-2 mb-4">
                                {[...Array(5)].map((_, index) => {
                                    const ratingValue = index + 1;
                                    return (
                                        <label key={index}>
                                            <input
                                                type="radio"
                                                name="rating"
                                                className="d-none"
                                                value={ratingValue}
                                                onClick={() => setRating(ratingValue)}
                                            />
                                            <FaStar
                                                size={40}
                                                className="cursor-pointer transition-all"
                                                color={ratingValue <= (hover || rating) ? "#ffc107" : "#e4e5e9"}
                                                onMouseEnter={() => setHover(ratingValue)}
                                                onMouseLeave={() => setHover(null)}
                                                style={{ cursor: 'pointer' }}
                                            />
                                        </label>
                                    );
                                })}
                            </div>

                            <div className="text-start mb-3">
                                <label className="form-label fw-semibold">Your Review</label>
                                <textarea
                                    className="form-control"
                                    rows="4"
                                    placeholder="Write your feedback here..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    required
                                ></textarea>
                            </div>
                        </div>
                        <div className="modal-footer border-0 pt-0">
                            <button type="button" className="btn btn-light px-4" onClick={onClose}>Cancel</button>
                            <button type="submit" className="btn btn-primary px-4 fw-bold" disabled={submitting}>
                                {submitting ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ReviewModal;
