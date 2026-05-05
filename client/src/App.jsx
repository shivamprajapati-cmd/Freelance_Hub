import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages (to be created)
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import JobListing from './pages/JobListing';
import JobDetails from './pages/JobDetails';
import ClientDashboard from './pages/ClientDashboard';
import FreelancerDashboard from './pages/FreelancerDashboard';
import PostJob from './pages/PostJob';
import ManageGigs from './pages/ManageGigs';
import FreelancerListing from './pages/FreelancerListing';
import FreelancerProfileDetail from './pages/FreelancerProfileDetail';
import Profile from './pages/Profile';
import Payments from './pages/Payments';
import AdminDashboard from './pages/AdminDashboard';
import Contact from './pages/Contact';
import HelpCenter from './pages/HelpCenter';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Footer from './components/Footer';

import { Toaster } from 'sonner';
import './App.css';

function App() {
    return (
        <AuthProvider>
            <Toaster position="top-right" richColors closeButton />
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <div className="app-container">
                    <Navbar />
                    <main className="py-4">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/jobs" element={<JobListing />} />
                            <Route path="/freelancers" element={<FreelancerListing />} />
                            <Route path="/profile/:id" element={<FreelancerProfileDetail />} />

                            {/* Client Routes */}
                            <Route element={<ProtectedRoute allowedRoles={['client']} />}>
                                <Route path="/client-dashboard" element={<ClientDashboard />} />
                                <Route path="/post-job" element={<PostJob />} />
                            </Route>

                            {/* Freelancer Routes */}
                            <Route element={<ProtectedRoute allowedRoles={['freelancer']} />}>
                                <Route path="/freelancer-dashboard" element={<FreelancerDashboard />} />
                                <Route path="/manage-gigs" element={<ManageGigs />} />
                            </Route>

                            {/* Shared Protected Routes */}
                            <Route element={<ProtectedRoute allowedRoles={['client', 'freelancer', 'admin']} />}>
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/payments" element={<Payments />} />
                                <Route path="/jobs/:id" element={<JobDetails />} />
                            </Route>
                            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                            </Route>
                            <Route path="/contact" element={<Contact />} />
                            <Route path="/help-center" element={<HelpCenter />} />
                            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                            <Route path="/terms-of-service" element={<TermsOfService />} />
                        </Routes>
                    </main>
                    <Footer />
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
