import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface PatientProfile {
    full_name: string;
    email: string;
    date_of_birth?: string;
    phone?: string;
    address?: string;
    blood_type?: string;
    emergency_contact?: string;
}

export default function Profile() {
    const [profile, setProfile] = useState<PatientProfile>({
        full_name: '',
        email: '',
        date_of_birth: '',
        phone: '',
        address: '',
        blood_type: 'O+',
        emergency_contact: '',
    });

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        // For now, we'll just populate from localStorage
        // In a real app, you'd fetch this from an API endpoint
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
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
            // Since there's no profile API endpoint in the current backend,
            // we'll just save to localStorage for now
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

    const bloodTypes = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">My Profile</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                View and manage your personal information
                            </p>
                        </div>

                        <button
                            onClick={() => {
                                localStorage.clear();
                                window.location.href = '/login';
                            }}
                            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors shadow-md hover:shadow-lg"
                        >
                            Logout
                        </button>
                    </div>
                </header>

                {/* Content */}
                <main className="pt-28 px-4 sm:px-6 lg:px-8 pb-12 max-w-2xl mx-auto w-full">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading profile...</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                            {/* Profile Header */}
                            <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-8 sm:px-8 sm:py-10 border-b border-gray-200/50">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                                            {profile.full_name}
                                        </h2>
                                        <p className="text-sm text-gray-600 mt-2">{profile.email}</p>
                                    </div>
                                    {!isEditing && (
                                        <button
                                            onClick={() => setIsEditing(true)}
                                            className="px-4 sm:px-6 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
                                        >
                                            Edit Profile
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Profile Form */}
                            <div className="px-6 py-8 sm:px-8 sm:py-10">
                                {error && (
                                    <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-lg text-sm font-medium">
                                        {error}
                                    </div>
                                )}

                                {success && (
                                    <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-4 rounded-lg text-sm font-medium">
                                        {success}
                                    </div>
                                )}

                                <form onSubmit={handleSave} className="space-y-6">
                                    {/* Full Name */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="full_name"
                                            value={profile.full_name}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-600 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={profile.email}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-600 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Date of Birth */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Date of Birth
                                        </label>
                                        <input
                                            type="date"
                                            name="date_of_birth"
                                            value={profile.date_of_birth || ''}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-600 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={profile.phone || ''}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="e.g., +1 (555) 123-4567"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-600 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Blood Type */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Blood Type
                                        </label>
                                        <select
                                            name="blood_type"
                                            value={profile.blood_type || 'O+'}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-600 disabled:cursor-not-allowed"
                                        >
                                            {bloodTypes.map((type) => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Address */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Address
                                        </label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={profile.address || ''}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Street address"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-600 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Emergency Contact */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Emergency Contact
                                        </label>
                                        <input
                                            type="tel"
                                            name="emergency_contact"
                                            value={profile.emergency_contact || ''}
                                            onChange={handleInputChange}
                                            disabled={!isEditing}
                                            placeholder="Name and phone number"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition disabled:bg-gray-50 disabled:text-gray-600 disabled:cursor-not-allowed"
                                        />
                                    </div>

                                    {/* Action Buttons */}
                                    {isEditing && (
                                        <div className="flex gap-4 pt-6 border-t border-gray-200">
                                            <button
                                                type="submit"
                                                disabled={saving}
                                                className="flex-1 px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-semibold rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
                                            >
                                                {saving ? 'Saving...' : 'Save Changes'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsEditing(false);
                                                    setError('');
                                                    setSuccess('');
                                                }}
                                                className="flex-1 px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-semibold rounded-lg transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
