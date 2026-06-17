import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from './config/api';

type UserRole = 'Doctor' | 'Nurse' | 'Cleaning' | 'Patient' | 'Hospital Administrator';

interface RoleConfig {
  label: string;
  idLabel: string;
  idPlaceholder: string;
  requiresVerification: boolean;
  description: string;
}

const roleConfigs: Record<UserRole, RoleConfig> = {
  Doctor: {
    label: 'Doctor / Physician',
    idLabel: 'Medical License Number',
    idPlaceholder: 'e.g., DOC-2024-001',
    requiresVerification: true,
    description: 'Medical doctor with admission approval authority',
  },
  Nurse: {
    label: 'Nurse / Ward Staff',
    idLabel: 'Nurse ID',
    idPlaceholder: 'e.g., NUR-2024-001',
    requiresVerification: true,
    description: 'Hospital nurse managing bed assignments',
  },
  Cleaning: {
    label: 'Cleaning / Maintenance Staff',
    idLabel: 'Staff ID',
    idPlaceholder: 'e.g., CLN-2024-001',
    requiresVerification: true,
    description: 'Cleaning and maintenance staff',
  },
  Patient: {
    label: 'Patient',
    idLabel: 'Patient ID / National ID',
    idPlaceholder: 'e.g., PAT-2024-001 or National ID',
    requiresVerification: false,
    description: 'Patient requesting admission',
  },
  'Hospital Administrator': {
    label: 'Hospital Administrator',
    idLabel: 'Admin ID',
    idPlaceholder: 'e.g., ADM-2024-001',
    requiresVerification: true,
    description: 'Hospital system administrator',
  },
};

export default function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'role-select' | 'form'>('role-select');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    officialId: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
    setStep('form');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.fullName.trim()) {
      setError('Full name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (!formData.officialId.trim()) {
      setError(`${roleConfigs[selectedRole!].idLabel} is required`);
      return false;
    }
    return true;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await apiClient.post('/signup', {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: selectedRole,
        officialId: formData.officialId,
      });

      setSuccess('Account created successfully! Redirecting to login...');
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Signup failed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Role Selection Screen
  if (step === 'role-select') {
    return (
      <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-cover bg-center" style={{ backgroundImage: 'url("https://cdn.builder.io/api/v1/image/assets%2F5de630c768a944379062efce0940e2db%2Fcc469d3f54c14f92b2952121f052834e?format=webp&width=800&height=1200")' }}>
        {/* Overlay for better readability */}
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"></div>

        <div className="w-full max-w-4xl mx-4 relative z-10">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">BedSys</h1>
            <p className="text-blue-100 text-sm">Hospital Bed Management System</p>
          </div>

          {/* Role Selection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
            {Object.entries(roleConfigs).map(([role, config]) => (
              <button
                key={role}
                onClick={() => handleRoleSelect(role as UserRole)}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 text-white hover:bg-white/20 hover:border-white/40 transition-all duration-200 text-center group"
              >
                <div className="mb-2 text-2xl">{getRoleEmoji(role as UserRole)}</div>
                <h3 className="font-bold text-base mb-1 group-hover:text-blue-300 transition">{config.label}</h3>
                <p className="text-[11px] text-white/60 leading-tight">{config.description}</p>
              </button>
            ))}
          </div>

          {/* Back to Login */}
          <div className="text-center">
            <p className="text-white/70">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-300 hover:text-blue-200 font-semibold transition">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Signup Form Screen
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-cover bg-center" style={{ backgroundImage: 'url("https://cdn.builder.io/api/v1/image/assets%2F5de630c768a944379062efce0940e2db%2Fcc469d3f54c14f92b2952121f052834e?format=webp&width=800&height=1200")' }}>
      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"></div>

      <div className="w-full max-w-[400px] mx-4 relative z-10">
        {/* Card */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-6 border border-white/20">
          {/* Header */}
          <div className="text-center mb-6">
            <button
              onClick={() => {
                setStep('role-select');
                setError('');
                setSelectedRole(null);
              }}
              className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-xs font-semibold mb-3 transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
            <div className="inline-block mb-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-xl">
                {getRoleEmoji(selectedRole!)}
              </div>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-0.5">Create Account</h2>
            <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">{roleConfigs[selectedRole!].label}</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs text-red-700 font-medium">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs text-green-700 font-medium">{success}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSignup} className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1 ml-1">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1 ml-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-700 mb-1 ml-1">
                {roleConfigs[selectedRole!].idLabel}
              </label>
              <input
                type="text"
                name="officialId"
                value={formData.officialId}
                onChange={handleInputChange}
                className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder={roleConfigs[selectedRole!].idPlaceholder}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1 ml-1">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1 ml-1">Confirm</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-xs font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 transition-all duration-200 shadow-md hover:shadow-lg mt-4"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-center text-[11px] text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-700 font-semibold transition">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getRoleEmoji(role: UserRole): string {
  const emojiMap: Record<UserRole, string> = {
    Doctor: '👨‍⚕️',
    Nurse: '👩‍⚕️',
    Cleaning: '🧹',
    Patient: '🏥',
    'Hospital Administrator': '👔',
  };
  return emojiMap[role];
}
