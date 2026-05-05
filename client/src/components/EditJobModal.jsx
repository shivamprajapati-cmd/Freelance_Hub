import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaSave, FaTimes, FaImage } from 'react-icons/fa';
import { toast } from 'sonner';

const EditJobModal = ({ isOpen, onClose, job, token, onJobUpdated }) => {
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        budget: '',
        skillsRequired: ''
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        if (job) {
            setFormData({
                title: job.title || '',
                description: job.description || '',
                category: job.category || '',
                budget: job.budget || '',
                skillsRequired: Array.isArray(job.skillsRequired) ? job.skillsRequired.join(', ') : job.skillsRequired || ''
            });
            setImagePreview(job.imageUrl ? job.imageUrl : null);
        }
    }, [job]);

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

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('category', formData.category);
            data.append('budget', formData.budget);
            data.append('skillsRequired', formData.skillsRequired);
            if (imageFile) {
                data.append('image', imageFile);
            }

            const response = await axios.put(`/api/jobs/${job._id}`, data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            onJobUpdated(response.data);
            onClose();
            toast.success('Job updated successfully!');
        } catch (error) {
            console.error('Error updating job:', error);
            toast.error(error.response?.data?.message || 'Failed to update job');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content border-0 shadow-lg rounded-4">
                    <div className="modal-header border-bottom p-4">
                        <h5 className="modal-title fw-bold">Edit Job Details</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body p-4">
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Job Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="row mb-3">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Category</label>
                                    <select name="category" className="form-select" value={formData.category} onChange={handleChange} required>
                                        <option value="">Select Category</option>
                                        {categories.map(cat => (
                                            <option key={cat._id} value={cat.name}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Budget (₹)</label>
                                    <input
                                        type="number"
                                        name="budget"
                                        className="form-control"
                                        value={formData.budget}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '' || parseFloat(val) >= 0) setFormData({ ...formData, budget: val });
                                        }}
                                        min="1"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">Required Skills (comma separated)</label>
                                <input
                                    type="text"
                                    name="skillsRequired"
                                    className="form-control"
                                    value={formData.skillsRequired}
                                    onChange={handleChange}
                                    placeholder="React, Node.js, etc."
                                    required
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">Update Image (Optional)</label>
                                <div className="d-flex align-items-center gap-3">
                                    {imagePreview && (
                                        <div className="border rounded rounded-3 overflow-hidden" style={{ width: '80px', height: '60px' }}>
                                            <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        className="form-control"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                </div>
                            </div>

                            <div className="mb-0">
                                <label className="form-label fw-semibold">Job Description</label>
                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="5"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                ></textarea>
                            </div>
                        </div>
                        <div className="modal-footer border-top p-3 px-4">
                            <button type="button" className="btn btn-light fw-bold px-4" onClick={onClose} disabled={loading}>
                                <FaTimes className="me-2" /> Cancel
                            </button>
                            <button type="submit" className="btn btn-primary fw-bold px-4" disabled={loading}>
                                {loading ? (
                                    <><span className="spinner-border spinner-border-sm me-2"></span> Updating...</>
                                ) : (
                                    <><FaSave className="me-2" /> Save Changes</>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditJobModal;
