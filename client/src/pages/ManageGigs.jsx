import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaPlus, FaTrash, FaEdit, FaRocket, FaClock, FaTag, FaImage, FaChevronLeft } from 'react-icons/fa';
import { toast } from 'sonner';

const ManageGigs = () => {
    const { user } = useContext(AuthContext);
    const [gigs, setGigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentGigId, setCurrentGigId] = useState(null);
    const [isVerified, setIsVerified] = useState(false);
    const [profileLoading, setProfileLoading] = useState(true);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        deliveryTime: '',
        category: 'Web Development'
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetchGigs();
        fetchCategories();
        fetchProfileStatus();
    }, [user.token]);

    const fetchProfileStatus = async () => {
        try {
            const { data } = await axios.get('/api/profiles/me', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setIsVerified(data.isVerified);
        } catch (error) {
            console.error('Error fetching profile status:', error);
        } finally {
            setProfileLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const { data } = await axios.get('/api/categories');
            setCategories(data);
            if (data.length > 0 && !isEditing) {
                setFormData(prev => ({ ...prev, category: data[0].name }));
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const fetchGigs = async () => {
        try {
            const { data } = await axios.get('/api/gigs/my-gigs', {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setGigs(data);
        } catch (error) {
            console.error('Error fetching gigs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (gig) => {
        setFormData({
            title: gig.title,
            description: gig.description,
            price: gig.price,
            deliveryTime: gig.deliveryTime,
            category: gig.category
        });
        setImagePreview(gig.imageUrl);
        setCurrentGigId(gig._id);
        setIsEditing(true);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setFormData({ title: '', description: '', price: '', deliveryTime: '', category: 'Web Development' });
        setImageFile(null);
        setImagePreview(null);
        setShowForm(false);
        setIsEditing(false);
        setCurrentGigId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('price', Number(formData.price));
            data.append('deliveryTime', Number(formData.deliveryTime));
            data.append('category', formData.category);

            if (imageFile) {
                data.append('image', imageFile);
            }

            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data'
                }
            };

            if (isEditing) {
                await axios.put(`/api/gigs/${currentGigId}`, data, config);
                toast.error('Gig updated successfully!');
            } else {
                await axios.post('/api/gigs', data, config);
                toast.error('Gig published successfully!');
            }

            resetForm();
            fetchGigs();
        } catch (error) {
            console.error('Gig Submit Error:', error.response || error);
            toast.error(`Submission Failed: ${error.response?.data?.message || error.message}`);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this service listing? This action cannot be undone.')) return;
        try {
            await axios.delete(`/api/gigs/${id}`, {
                headers: { Authorization: `Bearer ${user.token}` }
            });
            setGigs(gigs.filter(g => g._id !== id));
            toast.success('Gig deleted successfully!');
        } catch (error) {
            toast.error('Failed to delete gig.');
        }
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
            <div className="spinner-grow text-primary" role="status"></div>
        </div>
    );

    return (
        <div className="container py-5">
            <div className="row mb-5 align-items-center">
                <div className="col-lg-8">
                    <h1 className="display-5 fw-bold text-dark">Manage Your Services</h1>
                    <p className="lead text-muted">Create and manage your professional gigs to attract clients.</p>
                </div>
                <div className="col-lg-4 text-lg-end d-flex align-items-center justify-content-lg-end">
                    {!showForm ? (
                        <button
                            onClick={() => setShowForm(true)}
                            className="btn btn-primary btn-lg shadow-sm px-4 py-3 rounded-3 d-flex align-items-center gap-2"
                        >
                            <FaPlus /> Create New Gig
                        </button>
                    ) : (
                        <button onClick={resetForm} className="btn btn-light btn-lg border px-4 py-3 rounded-3 d-flex align-items-center gap-2">
                            <FaChevronLeft /> Back to Gigs
                        </button>
                    )}
                </div>
            </div>

            {!isVerified && !profileLoading && (
                <div className="alert alert-info border-0 shadow-sm rounded-4 p-4 mb-5 d-flex align-items-center gap-4 animate__animated animate__fadeIn dashboard-card-header">
                    <div className="bg-info bg-opacity-10 p-3 rounded-circle text-info">
                        <FaRocket size={24} />
                    </div>
                    <div>
                        <h5 className="fw-bold mb-1">Get Your Account Verified!</h5>
                        <p className="mb-0 text-dark opacity-75">To appear in search results and build trust with clients, your account needs to be verified. <strong>Publish your first service (Gig) below</strong> so our administration team can review and verify your profile.</p>
                    </div>
                </div>
            )}

            {showForm && (
                <div className="card border-0 shadow-lg rounded-4 mb-5 overflow-hidden animate__animated animate__fadeIn">
                    <div className="card-header bg-primary text-white p-4">
                        <h4 className="fw-bold mb-0">{isEditing ? 'Update Your Service' : 'Publish a New Service'}</h4>
                    </div>
                    <div className="card-body p-4 p-lg-5">
                        <form onSubmit={handleSubmit}>
                            <div className="row g-4">
                                <div className="col-12">
                                    <label className="form-label fw-bold h6">Gig Title <span className="text-danger">*</span></label>
                                    <input
                                        type="text"
                                        className="form-control form-control-lg bg-light border-0"
                                        placeholder="e.g. I will build an E-commerce website with React"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        required
                                    />
                                    <div className="form-text mt-2">Make it catchy and descriptive.</div>
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label fw-bold h6">Starting Price (₹) <span className="text-danger">*</span></label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-light border-0">₹</span>
                                        <input
                                            type="number"
                                            className="form-control form-control-lg bg-light border-0"
                                            value={formData.price}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val === '' || parseFloat(val) >= 0) {
                                                    setFormData({ ...formData, price: val });
                                                }
                                            }}
                                            min="1"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-bold h6">Delivery Time (Days) <span className="text-danger">*</span></label>
                                    <input
                                        type="number"
                                        className="form-control form-control-lg bg-light border-0"
                                        value={formData.deliveryTime}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '' || parseInt(val) >= 0) {
                                                setFormData({ ...formData, deliveryTime: val });
                                            }
                                        }}
                                        min="1"
                                        required
                                    />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label fw-bold h6">Category <span className="text-danger">*</span></label>
                                    <select
                                        className="form-select form-select-lg bg-light border-0"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        {categories.length > 0 ? (
                                            categories.map(cat => (
                                                <option key={cat._id} value={cat.name}>{cat.name}</option>
                                            ))
                                        ) : (
                                            <option>Loading categories...</option>
                                        )}
                                    </select>
                                </div>
                                <div className="col-12">
                                    <label className="form-label fw-bold h6">Gig Description <span className="text-danger">*</span></label>
                                    <textarea
                                        className="form-control bg-light border-0"
                                        rows="6"
                                        placeholder="Explain exactly what you offer and what is included..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        required
                                    ></textarea>
                                </div>

                                <div className="col-12">
                                    <label className="form-label fw-bold h6">Gig Image</label>
                                    <input
                                        type="file"
                                        className="form-control form-control-lg bg-light border-0"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                    {imagePreview && (
                                        <div className="mt-3">
                                            <img src={imagePreview} alt="Preview" className="rounded-3 shadow-sm" style={{ maxHeight: '200px', width: 'auto' }} />
                                        </div>
                                    )}
                                    <div className="form-text mt-2">Browse your file to add a showcase image for your gig.</div>
                                </div>

                                <div className="col-12 text-end pt-3">
                                    <button type="submit" className="btn btn-primary btn-lg px-5 py-3 fw-bold rounded-pill">
                                        {isEditing ? 'Save Changes' : 'Publish Service Now'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="row g-4">
                {gigs.length > 0 ? (
                    gigs.map(gig => (
                        <div className="col-md-6 col-lg-4" key={gig._id}>
                            <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden transition-all hover-shadow">
                                <div className="position-relative">
                                    <img src={gig.imageUrl || 'https://via.placeholder.com/400x250'} className="card-img-top" alt={gig.title} style={{ height: '220px', objectFit: 'cover' }} />
                                    <div className="position-absolute top-0 end-0 m-3">
                                        <span className="badge bg-white text-dark shadow-sm py-2 px-3 fw-bold">₹{gig.price}</span>
                                    </div>
                                </div>
                                <div className="card-body p-4">
                                    <span className="badge bg-primary bg-opacity-10 text-primary small mb-2">{gig.category}</span>
                                    <h5 className="fw-bold mb-3 line-clamp-2">{gig.title}</h5>
                                    <p className="text-muted small mb-4 " style={{ height: '40px', overflow: 'hidden' }}>{gig.description}</p>

                                    <div className="d-flex align-items-center justify-content-between text-muted small border-top pt-3">
                                        <div className="d-flex align-items-center gap-2">
                                            <FaClock /> {gig.deliveryTime} Days Delivery
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                            <span className={`badge rounded-circle p-1 ${gig.status === 'active' ? 'bg-success' : 'bg-warning'}`}></span>
                                            {gig.status.toUpperCase()}
                                        </div>
                                    </div>
                                </div>
                                <div className="card-footer bg-white border-0 p-4 pt-0 d-flex gap-2">
                                    <button onClick={() => handleEdit(gig)} className="btn btn-outline-dark flex-grow-1 py-2 rounded-3 d-flex align-items-center justify-content-center gap-2">
                                        <FaEdit /> Edit
                                    </button>
                                    <button onClick={() => handleDelete(gig._id)} className="btn btn-outline-danger py-2 px-3 rounded-3">
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : !showForm && (
                    <div className="col-12 text-center py-5">
                        <div className="p-5 border-2 border-dashed rounded-4 bg-light shadow-sm">
                            <div className="mb-4">
                                <FaRocket size={60} className="text-primary opacity-25" />
                            </div>
                            <h3 className="fw-bold text-dark">No Active Gigs Found</h3>
                            <p className="text-muted lead max-w-500 mx-auto mb-4">You haven't listed any services yet. Start selling to grow your freelancer business!</p>
                            <button onClick={() => setShowForm(true)} className="btn btn-primary d-inline-flex align-items-center gap-2 px-4 py-2">
                                <FaPlus /> Create Your First Gig
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageGigs;
