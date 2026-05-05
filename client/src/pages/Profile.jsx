import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaUserEdit, FaGlobe, FaRupeeSign, FaUniversity, FaMobileAlt, FaWallet } from 'react-icons/fa';
import { toast } from 'sonner';

const Profile = () => {
    const { user } = useContext(AuthContext);
    const [profile, setProfile] = useState({
        bio: '',
        skills: '',
        hourlyRate: '',
        experience: '',
        portfolio: '',
        companyName: '',
        website: '',
        profileImage: '',
        paymentDetails: {
            bankName: '',
            accountNumber: '',
            ifscCode: '',
            upiId: ''
        }
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await axios.get('/api/profiles/me', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });

                setProfile({
                    ...data,
                    skills: data.skills ? (Array.isArray(data.skills) ? data.skills.join(', ') : data.skills) : '',
                    portfolio: data.portfolio ? (Array.isArray(data.portfolio) ? data.portfolio.join(', ') : data.portfolio) : '',
                    paymentDetails: data.paymentDetails || {
                        bankName: '',
                        accountNumber: '',
                        ifscCode: '',
                        upiId: ''
                    }
                });
                setImagePreview(data.profileImage);
            } catch (error) {
                console.log('No profile found yet');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [user.token]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUpdating(true);
        try {
            const data = new FormData();
            data.append('bio', profile.bio);

            if (user.role === 'freelancer') {
                data.append('skills', profile.skills);
                data.append('hourlyRate', profile.hourlyRate);
                data.append('experience', profile.experience);
                data.append('portfolio', profile.portfolio);

                // Nest payment details for backend processing
                data.append('paymentDetails[bankName]', profile.paymentDetails.bankName);
                data.append('paymentDetails[accountNumber]', profile.paymentDetails.accountNumber);
                data.append('paymentDetails[ifscCode]', profile.paymentDetails.ifscCode);
                data.append('paymentDetails[upiId]', profile.paymentDetails.upiId);
            } else {
                data.append('companyName', profile.companyName);
                data.append('website', profile.website);
            }

            if (imageFile) {
                data.append('image', imageFile);
            }

            await axios.post('/api/profiles', data, {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            toast.success('Profile updated successfully!');
        } catch (error) {
            console.error('Profile update error:', error);
            toast.error('Error updating profile');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                        <div className="bg-primary p-5 text-white">
                            <div className="d-flex align-items-center gap-4">
                                <img
                                    src={imagePreview || profile.profileImage || `https://ui-avatars.com/api/?name=${user.name}&background=fff&color=10b981`}
                                    alt="Profile"
                                    className="rounded-circle border border-4 border-white shadow-lg"
                                    width="100"
                                    height="100"
                                    style={{ objectFit: 'cover' }}
                                />
                                <div>
                                    <h2 className="fw-bold mb-1">{user.name}</h2>
                                    <p className="mb-0 text-white-50">{user.email} • {user.role.toUpperCase()}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card-body p-5">
                            <form onSubmit={handleSubmit}>
                                <h4 className="fw-bold mb-4 d-flex align-items-center gap-2">
                                    <FaUserEdit /> Edit {user.role === 'freelancer' ? 'Freelancer' : 'Client'} Profile
                                </h4>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">About / Bio</label>
                                    <textarea
                                        className="form-control"
                                        rows="6"
                                        placeholder={user.role === 'freelancer' ? "Tell clients about your experience..." : "Tell freelancers about your company..."}
                                        value={profile.bio || ''}
                                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                                        required
                                    ></textarea>
                                </div>

                                {user.role === 'freelancer' ? (
                                    <>
                                        <div className="row mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Skills (comma separated)</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light"><FaGlobe className="text-muted" /></span>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="e.g. JavaScript, React, Python"
                                                        value={profile.skills || ''}
                                                        onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Hourly Rate (₹)</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light"><FaRupeeSign className="text-muted" /></span>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        placeholder="30"
                                                        value={profile.hourlyRate || ''}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            if (val === '' || parseFloat(val) >= 0) {
                                                                setProfile({ ...profile, hourlyRate: val });
                                                            }
                                                        }}
                                                        min="1"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mb-4">
                                            <label className="form-label fw-semibold">Years of Experience / Background</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="e.g. 5+ years in Web Development"
                                                value={profile.experience || ''}
                                                onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                                            />
                                        </div>

                                        <div className="mb-4">
                                            <label className="form-label fw-semibold">Portfolio Links (comma separated)</label>
                                            <textarea
                                                className="form-control"
                                                rows="2"
                                                placeholder="https://github.com/mywork, https://behance.net/design"
                                                value={profile.portfolio || ''}
                                                onChange={(e) => setProfile({ ...profile, portfolio: e.target.value })}
                                            ></textarea>
                                        </div>

                                        <hr className="my-5" />
                                        <h5 className="fw-bold mb-4 d-flex align-items-center gap-2 text-primary">
                                            <FaWallet /> Payout & Bank Details
                                            <small className="text-muted fw-normal ms-2" style={{ fontSize: '0.7em' }}>(Private to platform)</small>
                                        </h5>

                                        <div className="row mb-4">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label fw-semibold">Bank Name</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light"><FaUniversity className="text-muted" /></span>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="e.g. HDFC Bank"
                                                        value={profile.paymentDetails?.bankName || ''}
                                                        onChange={(e) => setProfile({ ...profile, paymentDetails: { ...profile.paymentDetails, bankName: e.target.value } })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label fw-semibold">Account Number</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="XXXX XXXX XXXX"
                                                    value={profile.paymentDetails?.accountNumber || ''}
                                                    onChange={(e) => setProfile({ ...profile, paymentDetails: { ...profile.paymentDetails, accountNumber: e.target.value } })}
                                                />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label fw-semibold">IFSC Code</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="HDFC0001234"
                                                    value={profile.paymentDetails?.ifscCode || ''}
                                                    onChange={(e) => setProfile({ ...profile, paymentDetails: { ...profile.paymentDetails, ifscCode: e.target.value.toUpperCase() } })}
                                                />
                                            </div>
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label fw-semibold">UPI ID</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light"><FaMobileAlt className="text-muted" /></span>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="user@upi"
                                                        value={profile.paymentDetails?.upiId || ''}
                                                        onChange={(e) => setProfile({ ...profile, paymentDetails: { ...profile.paymentDetails, upiId: e.target.value } })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="row mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Company Name</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="e.g. Acme Corp"
                                                    value={profile.companyName || ''}
                                                    onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold">Website</label>
                                                <input
                                                    type="url"
                                                    className="form-control"
                                                    placeholder="https://example.com"
                                                    value={profile.website || ''}
                                                    onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">Profile Image</label>
                                    <input
                                        type="file"
                                        className="form-control"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                    {imagePreview && (
                                        <div className="mt-3">
                                            <img src={imagePreview} alt="Preview" className="rounded-circle shadow" width="80" height="80" style={{ objectFit: 'cover' }} />
                                        </div>
                                    )}
                                    <small className="text-muted">Browse your file to update your profile image.</small>
                                </div>

                                <button type="submit" className="btn btn-primary px-5 fw-bold" disabled={updating}>
                                    {updating ? 'Saving...' : 'Save Changes'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
