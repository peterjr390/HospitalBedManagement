import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import apiClient from './config/api';
import NurseDashboard from './NurseDashboard';
import DoctorDashboard from './DoctorDashboard';
import PatientDashboard from './PatientDashboard';
import CleanerDashboard from './CleanerDashboard';
import AdminDashboard from './AdminDashboard';
import Signup from './Signup';
import Beds from './Beds';
import Admissions from './Admissions';
import Profile from './Profile';
import NurseProfile from './NurseProfile';
import DoctorProfile from './DoctorProfile';
import AdminProfile from './AdminProfile';
import CleanerProfile from './CleanerProfile';
import Users from './Users';
import Wards from './Wards';
import Analytics from './Analytics';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiClient.post('/login', {
        email,
        password,
      });

      const { token, role } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('role', role);

      // Map roles to dashboard paths
      const roleDashboardMap: Record<string, string> = {
        'Doctor': '/doctor-dashboard',
        'Nurse': '/nurse-dashboard',
        'Patient': '/patient-dashboard',
        'Cleaning': '/cleaner-dashboard',
        'Hospital Administrator': '/admin-dashboard',
      };

      const dashboardPath = roleDashboardMap[role] || '/login';
      window.location.href = dashboardPath;
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-cover bg-center" style={{ backgroundImage: 'url("https://cdn.builder.io/api/v1/image/assets%2F5de630c768a944379062efce0940e2db%2Fcc469d3f54c14f92b2952121f052834e?format=webp&width=800&height=1200")' }}>
      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"></div>

      <div className="w-full max-w-[380px] mx-4 relative z-10">
        {/* Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-white/20">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-block mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">BedSys</h1>
            <p className="text-gray-600 text-xs">Hospital Bed Management System</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-700 font-medium">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="name@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 ml-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-5 pt-5 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="text-blue-600 hover:text-blue-700 font-semibold transition">
                Sign Up
              </Link>
            </p>
          </div>
        </div>

        {/* Features info */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { icon: '👨‍⚕️', label: 'Doctors' },
            { icon: '👩‍⚕️', label: 'Nurses' },
            { icon: '🏥', label: 'Patients' },
          ].map((item) => (
            <div key={item.label} className="text-center text-white/70 text-xs">
              <div className="text-2xl mb-1">{item.icon}</div>
              <p>{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// NurseDashboard component is imported from ./NurseDashboard


function App() {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Nurse dashboard */}
        <Route
          path="/nurse-dashboard"
          element={
            token && role?.toLowerCase().includes('nurse') ? (
              <NurseDashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/doctor-dashboard"
          element={
            token && role?.toLowerCase().includes('doctor') ? (
              <DoctorDashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Patient dashboard */}
        <Route
          path="/patient-dashboard"
          element={
            token && role?.toLowerCase() === 'patient' ? (
              <PatientDashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Cleaner dashboard */}
        <Route
          path="/cleaner-dashboard"
          element={
            token && role?.toLowerCase() === 'cleaning' ? (
              <CleanerDashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Admin dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            token && role?.toLowerCase() === 'hospital administrator' ? (
              <AdminDashboard />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Beds page */}
        <Route
          path="/beds"
          element={
            token && (role?.toLowerCase().includes('nurse') || role?.toLowerCase() === 'hospital administrator') ? (
              <Beds />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Admissions page */}
        <Route
          path="/admissions"
          element={
            token && (role?.toLowerCase().includes('doctor') || role?.toLowerCase().includes('nurse') || role?.toLowerCase() === 'hospital administrator') ? (
              <Admissions />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Profile pages */}
        <Route
          path="/profile"
          element={
            token && role?.toLowerCase() === 'patient' ? (
              <Profile />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/doctor-profile"
          element={
            token && role?.toLowerCase().includes('doctor') ? (
              <DoctorProfile />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/nurse-profile"
          element={
            token && role?.toLowerCase().includes('nurse') ? (
              <NurseProfile />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin-profile"
          element={
            token && role?.toLowerCase() === 'hospital administrator' ? (
              <AdminProfile />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/cleaner-profile"
          element={
            token && role?.toLowerCase() === 'cleaning' ? (
              <CleanerProfile />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Users page */}
        <Route
          path="/users"
          element={
            token && role?.toLowerCase() === 'hospital administrator' ? (
              <Users />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Wards page */}
        <Route
          path="/wards"
          element={
            token && role?.toLowerCase() === 'hospital administrator' ? (
              <Wards />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Protected Analytics page */}
        <Route
          path="/analytics"
          element={
            token && role?.toLowerCase() === 'hospital administrator' ? (
              <Analytics />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
