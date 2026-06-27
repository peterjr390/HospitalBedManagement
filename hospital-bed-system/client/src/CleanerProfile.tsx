import { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  AlertTriangle,
  Camera,
  Calendar,
  Droplets,
  Building,
  Save,
  X,
  Pencil,
  LogOut,
} from 'lucide-react';
import Sidebar from './components/Sidebar';

interface CleanerProfileData {
  full_name: string;
  email: string;
  date_of_birth?: string;
  phone?: string;
  address?: string;
  blood_type?: string;
  emergency_contact?: string;
  nearest_facility?: string;
}

export default function CleanerProfile() {
  const [profile, setProfile] = useState<CleanerProfileData>({
    full_name: '',
    email: '',
    date_of_birth: '',
    phone: '',
    address: '',
    blood_type: 'O+',
    emergency_contact: '',
    nearest_facility: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setProfile((prev) => ({
      ...prev,
      full_name: localStorage.getItem('userName') || '',
      email: localStorage.getItem('userEmail') || '',
    }));
    setLoading(false);
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      localStorage.setItem('userProfile', JSON.stringify(profile));
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (err: any) {
      setError('Failed to update profile');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const bloodTypes = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

  const getInitials = (name: string) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Sidebar />
        <div className="flex-1 ml-64 flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
            <p className="text-gray-500 font-medium">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      <Sidebar />

      <div className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1e293b]">
                My Profile
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                View and manage your personal information
              </p>
            </div>

            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = '/login';
              }}
              className="w-full sm:w-auto bg-[#dc2626] hover:bg-red-700 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="pt-28 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-lg text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-4 rounded-lg text-sm font-medium">
              {success}
            </div>
          )}

          {/* Edit Mode Toggle */}
          <div className="bg-white rounded-xl border border-gray-200/60 shadow-sm px-5 py-4 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Pencil className="w-4 h-4 text-[#2563eb]" />
              <span className="text-sm font-semibold text-[#1e293b]">
                Edit Mode
              </span>
              <span className="text-xs text-gray-400 hidden sm:inline">
                — Toggle to enable or disable form editing
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isEditing}
                onChange={(e) => {
                  setIsEditing(e.target.checked);
                  if (!e.target.checked) {
                    setError('');
                    setSuccess('');
                  }
                }}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#2563eb]/30 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2563eb]"></div>
              <span className="ml-3 text-sm font-medium text-gray-600">
                {isEditing ? 'Active' : 'Disabled'}
              </span>
            </label>
          </div>

          {/* Profile Grid - Bento Layout */}
          <form onSubmit={handleSave}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - 3 stacked cards */}
              <div className="lg:col-span-1 flex flex-col gap-6">
                {/* Card: Contact Information */}
                <div className="bg-white rounded-xl border border-gray-200/60 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#2563eb]" />
                    <h3 className="text-sm font-bold text-[#1e293b]">
                      Contact Information
                    </h3>
                  </div>
                  <div className="p-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Email Address
                        </label>
                        {isEditing && (
                          <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                            <Pencil className="w-3 h-3" /> Edit
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="email"
                          name="email"
                          value={profile.email}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="your@email.com"
                          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Phone Number
                        </label>
                        {isEditing && (
                          <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                            <Pencil className="w-3 h-3" /> Edit
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="tel"
                          name="phone"
                          value={profile.phone || ''}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="+1 (555) 123-4567"
                          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card: Location & Logistics */}
                <div className="bg-white rounded-xl border border-gray-200/60 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#2563eb]" />
                    <h3 className="text-sm font-bold text-[#1e293b]">
                      Location & Logistics
                    </h3>
                  </div>
                  <div className="p-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Address
                        </label>
                        {isEditing && (
                          <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                            <Pencil className="w-3 h-3" /> Edit
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          name="address"
                          value={profile.address || ''}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="Street address"
                          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Nearest Facility
                        </label>
                        {isEditing && (
                          <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                            <Pencil className="w-3 h-3" /> Edit
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          name="nearest_facility"
                          value={profile.nearest_facility || ''}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="Nearest hospital branch"
                          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card: Emergency Contact */}
                <div className="bg-white rounded-xl border border-gray-200/60 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#2563eb]" />
                    <h3 className="text-sm font-bold text-[#1e293b]">
                      Emergency Contact
                    </h3>
                  </div>
                  <div className="p-5">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                          Name and Phone
                        </label>
                        {isEditing && (
                          <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                            <Pencil className="w-3 h-3" /> Edit
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          name="emergency_contact"
                          value={profile.emergency_contact || ''}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          placeholder="Name and phone number"
                          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Personal Information */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl border border-gray-200/60 shadow-sm overflow-hidden h-full">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2.5">
                    <User className="w-4 h-4 text-[#2563eb]" />
                    <h3 className="text-sm font-bold text-[#1e293b]">
                      Personal Information
                    </h3>
                  </div>
                  <div className="p-5 sm:p-7">
                    {/* Avatar */}
                    <div className="flex items-center gap-6 mb-8">
                      <div className="relative shrink-0">
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#2563eb] to-[#1e293b] flex items-center justify-center text-white text-2xl sm:text-3xl font-bold shadow-lg">
                          {getInitials(profile.full_name)}
                        </div>
                        {isEditing && (
                          <div className="absolute -bottom-1 -right-1 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border-2 border-gray-200 shadow-md flex items-center justify-center cursor-pointer hover:bg-gray-50 transition">
                            <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563eb]" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-base sm:text-lg font-bold text-[#1e293b]">
                          {profile.full_name || 'Your Name'}
                        </p>
                        <p className="text-xs sm:text-sm text-gray-500">
                          {profile.email || 'your@email.com'}
                        </p>
                      </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="sm:col-span-2">
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Full Name
                          </label>
                          {isEditing && (
                            <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                              <Pencil className="w-3 h-3" /> Edit
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            name="full_name"
                            value={profile.full_name}
                            onChange={handleInputChange}
                            disabled={!isEditing}
                            placeholder="John Doe"
                            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Date of Birth
                          </label>
                          {isEditing && (
                            <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                              <Pencil className="w-3 h-3" /> Edit
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="date"
                            name="date_of_birth"
                            value={profile.date_of_birth || ''}
                            onChange={handleInputChange}
                            disabled={!isEditing}
                            className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Blood Type
                          </label>
                          {isEditing && (
                            <span className="text-[10px] text-[#2563eb] font-medium flex items-center gap-0.5 cursor-pointer">
                              <Pencil className="w-3 h-3" /> Edit
                            </span>
                          )}
                        </div>
                        <div className="relative">
                          <Droplets className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <select
                            name="blood_type"
                            value={profile.blood_type || 'O+'}
                            onChange={handleInputChange}
                            disabled={!isEditing}
                            className="w-full pl-9 pr-10 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] outline-none hover:border-gray-300 transition disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed appearance-none bg-white"
                          >
                            {bloodTypes.map((type) => (
                              <option key={type} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto min-w-[220px] px-8 py-3 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold rounded-lg transition-all shadow-md hover:shadow-lg disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="w-full sm:w-auto min-w-[220px] px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            )}
          </form>
        </main>
      </div>
    </div>
  );
}
