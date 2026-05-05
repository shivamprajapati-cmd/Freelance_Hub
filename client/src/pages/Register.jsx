import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaUserTag, FaEye, FaEyeSlash } from 'react-icons/fa';

import { toast } from 'sonner';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'freelancer'
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const { data } = await axios.post('/api/auth/register', formData);
            login(data);
            toast.success(`Welcome to FreelanceHub, ${data.name}!`);
            if (data.role === 'client') {
                navigate('/client-dashboard');
            } else {
                navigate('/freelancer-dashboard');
            }
        } catch (err) {
            const message = err.response?.data?.message || 'Registration failed. Please try again.';
            setError(message);
            toast.error(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                        <div className="card-body p-5">
                            <div className="text-center mb-4">
                                <h2 className="fw-bold">Create Account</h2>
                                <p className="text-muted">Join the world's most popular workforce</p>
                            </div>

                            {error && <div className="alert alert-danger">{error}</div>}

                            <form onSubmit={handleSubmit}>
                                <div className="row g-3 mb-3">
                                    <div className="col-md-12">
                                        <label className="form-label fw-semibold">Full Name</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0">
                                                <FaUser className="text-muted" />
                                            </span>
                                            <input
                                                name="name"
                                                type="text"
                                                className="form-control bg-light border-start-0"
                                                placeholder="John Doe"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="col-md-12">
                                        <label className="form-label fw-semibold">Email Address</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0">
                                                <FaEnvelope className="text-muted" />
                                            </span>
                                            <input
                                                name="email"
                                                type="email"
                                                className="form-control bg-light border-start-0"
                                                placeholder="john@example.com"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="col-md-12">
                                        <label className="form-label fw-semibold">Password</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0">
                                                <FaLock className="text-muted" />
                                            </span>
                                            <input
                                                name="password"
                                                type={showPassword ? "text" : "password"}
                                                className="form-control bg-light border-start-0 border-end-0"
                                                placeholder="••••••••"
                                                value={formData.password}
                                                onChange={handleChange}
                                                required
                                                minLength="6"
                                            />
                                            <button
                                                type="button"
                                                className="input-group-text bg-light border-start-0"
                                                onClick={() => setShowPassword(!showPassword)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {showPassword ? <FaEyeSlash className="text-muted" /> : <FaEye className="text-muted" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="col-md-12">
                                        <label className="form-label fw-semibold">I want to...</label>
                                        <div className="d-flex gap-3 mt-1">
                                            <div className={`role-option flex-fill p-3 border rounded-3 text-center cursor-pointer ${formData.role === 'freelancer' ? 'border-primary bg-primary bg-opacity-10' : 'bg-light'}`}
                                                onClick={() => setFormData({ ...formData, role: 'freelancer' })}
                                                style={{ cursor: 'pointer' }}>
                                                <input type="radio" className="d-none" name="role" value="freelancer" checked={formData.role === 'freelancer'} readOnly />
                                                <div className="fw-bold">Work as a Freelancer</div>
                                            </div>
                                            <div className={`role-option flex-fill p-3 border rounded-3 text-center cursor-pointer ${formData.role === 'client' ? 'border-primary bg-primary bg-opacity-10' : 'bg-light'}`}
                                                onClick={() => setFormData({ ...formData, role: 'client' })}
                                                style={{ cursor: 'pointer' }}>
                                                <input type="radio" className="d-none" name="role" value="client" checked={formData.role === 'client'} readOnly />
                                                <div className="fw-bold">Hire for a Project</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary w-100 py-3 fw-bold rounded-3 shadow-sm mb-3 mt-3"
                                    disabled={isLoading}
                                >
                                    {isLoading ? 'Creating Account...' : 'Sign Up'}
                                </button>
                            </form>

                            <div className="text-center">
                                <p className="mb-0 text-muted">
                                    Already have an account? <Link to="/login" className="text-decoration-none fw-bold">Login</Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
