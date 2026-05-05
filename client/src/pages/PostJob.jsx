import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaPaperPlane } from 'react-icons/fa';

import { toast } from 'sonner';

const PostJob = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Web Development',
        budget: '',
        skillsRequired: '',
        imageUrl: ''
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const { data } = await axios.get('/api/categories');
                setCategories(data);
                if (data.length > 0) {
                    setFormData(prev => ({ ...prev, category: data[0].name }));
                }
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };
        fetchCategories();
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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

            await axios.post('/api/jobs', data, {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            toast.success('Job posted successfully!');
            navigate('/client-dashboard');
        } catch (error) {
            console.error('Error posting job:', error);
            const message = error.response?.data?.message || 'Failed to post job. Please try again.';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-lg rounded-4 p-5">
                        <h2 className="fw-bold mb-4">Post a New Job</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="form-label fw-semibold">Job Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    className="form-control form-control-lg"
                                    placeholder="e.g. Build a Responsive E-commerce Website"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="row mb-4">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Category</label>
                                    <select name="category" className="form-select form-select-lg" value={formData.category} onChange={handleChange}>
                                        {categories.length > 0 ? (
                                            categories.map(cat => (
                                                <option key={cat._id} value={cat.name}>{cat.name}</option>
                                            ))
                                        ) : (
                                            <option>Loading categories...</option>
                                        )}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Budget (₹)</label>
                                    <input
                                        type="number"
                                        name="budget"
                                        className="form-control form-control-lg"
                                        placeholder="e.g. 500"
                                        value={formData.budget}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '' || parseFloat(val) >= 0) {
                                                setFormData({ ...formData, budget: val });
                                            }
                                        }}
                                        min="1"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-semibold">Required Skills (comma separated)</label>
                                <input
                                    type="text"
                                    name="skillsRequired"
                                    className="form-control"
                                    placeholder="React, Node.js, MongoDB..."
                                    value={formData.skillsRequired}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="mb-4">
                                <label className="form-label fw-semibold">Job Image</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                                {imagePreview && (
                                    <div className="mt-2 text-center border rounded-3 overflow-hidden" style={{ maxHeight: '200px' }}>
                                        <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                )}
                                <small className="text-muted">Browse your file to add a job image (Optional).</small>
                            </div>

                            <div className="mb-5">
                                <label className="form-label fw-semibold">Job Description</label>
                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="8"
                                    placeholder="Describe the project goals, deliverables, and requirements..."
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                ></textarea>
                            </div>

                            <div className="d-grid">
                                <button type="submit" className="btn btn-primary btn-lg fw-bold py-3 shadow" disabled={loading}>
                                    {loading ? 'Posting...' : <><FaPaperPlane className="me-2" /> Post Job Now</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PostJob;
