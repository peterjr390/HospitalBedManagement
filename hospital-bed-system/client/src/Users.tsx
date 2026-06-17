import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface StaffMember {
    id: number;
    official_id: string;
    role_type: string;
    department?: string;
    name: string;
    created_at: string;
    user_id?: number;
    email?: string;
    full_name?: string;
}

interface NewStaffForm {
    officialId: string;
    roleType: 'Doctor' | 'Nurse' | 'Cleaning';
    department: string;
    name: string;
}

export default function Users() {
    const [staffList, setStaffList] = useState<StaffMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [filterRole, setFilterRole] = useState('All');

    const [formData, setFormData] = useState<NewStaffForm>({
        officialId: '',
        roleType: 'Doctor',
        department: '',
        name: '',
    });

    const fetchStaff = async () => {
        try {
            const res = await apiClient.get('/admin/staff/list');
            setStaffList(res.data);
        } catch (err: any) {
            console.error('Failed to fetch staff:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStaff();
        const interval = setInterval(fetchStaff, 30000);
        return () => clearInterval(interval);
    }, []);

    const filteredStaff =
        filterRole === 'All' ? staffList : staffList.filter((s) => s.role_type === filterRole);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleAddStaff = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            const res = await apiClient.post('/admin/staff/register', {
                officialId: formData.officialId,
                roleType: formData.roleType,
                department: formData.department || null,
                name: formData.name,
            });

            setSuccess('Staff member registered successfully!');
            setFormData({
                officialId: '',
                roleType: 'Doctor',
                department: '',
                name: '',
            });
            setShowAddForm(false);
            fetchStaff();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to register staff member');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteStaff = async (staffId: number, staffName: string) => {
        if (!confirm(`Are you sure you want to delete ${staffName}? This action cannot be undone.`)) {
            return;
        }

        try {
            const res = await apiClient.delete(`/admin/staff/${staffId}`);
            setSuccess('Staff member deleted successfully');
            fetchStaff();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to delete staff member');
        }
    };

    const roleColors = {
        Doctor: 'bg-blue-100 text-blue-800',
        Nurse: 'bg-emerald-100 text-emerald-800',
        Cleaning: 'bg-amber-100 text-amber-800',
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Staff Management</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Manage hospital staff members</p>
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
                <main className="pt-28 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
                    {/* Add Staff Section */}
                    <div className="mb-8">
                        <button
                            onClick={() => setShowAddForm(!showAddForm)}
                            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg"
                        >
                            {showAddForm ? 'Cancel' : '+ Register New Staff'}
                        </button>
                    </div>

                    {showAddForm && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-7 mb-10">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Register New Staff Member</h2>

                            {error && (
                                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-lg text-sm font-medium">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleAddStaff} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Official ID *
                                        </label>
                                        <input
                                            type="text"
                                            name="officialId"
                                            value={formData.officialId}
                                            onChange={handleInputChange}
                                            placeholder="e.g., DOC-001, NUR-001"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Role Type *
                                        </label>
                                        <select
                                            name="roleType"
                                            value={formData.roleType}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                        >
                                            <option value="Doctor">Doctor</option>
                                            <option value="Nurse">Nurse</option>
                                            <option value="Cleaning">Cleaning Staff</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Dr. Ahmed Hassan"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Department
                                        </label>
                                        <input
                                            type="text"
                                            name="department"
                                            value={formData.department}
                                            onChange={handleInputChange}
                                            placeholder="e.g., General Medicine"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddForm(false)}
                                        className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-semibold rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="px-8 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-semibold rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
                                    >
                                        {submitting ? 'Registering...' : 'Register Staff'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Filter */}
                    <div className="mb-6 flex flex-wrap gap-2 items-center">
                        <span className="text-sm font-semibold text-gray-700">Filter by Role:</span>
                        {['All', 'Doctor', 'Nurse', 'Cleaning'].map((role) => (
                            <button
                                key={role}
                                onClick={() => setFilterRole(role)}
                                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                                    filterRole === role
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {role}
                            </button>
                        ))}
                    </div>

                    {/* Messages */}
                    {error && !showAddForm && (
                        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-lg text-sm font-medium">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-4 rounded-lg text-sm font-medium">
                            {success}
                        </div>
                    )}

                    {/* Staff List */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading staff...</p>
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200/50">
                                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Official ID
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Name
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Role
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Department
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Registered
                                            </th>
                                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200/50">
                                        {filteredStaff.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-16 text-center">
                                                    <p className="text-gray-500 text-sm font-medium">
                                                        No staff members found
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredStaff.map((staff) => (
                                                <tr
                                                    key={staff.id}
                                                    className="hover:bg-blue-50/30 transition-colors duration-150"
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-semibold text-gray-900">
                                                            {staff.official_id}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {staff.name}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span
                                                            className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${
                                                                roleColors[
                                                                    staff.role_type as keyof typeof roleColors
                                                                ] || 'bg-gray-100 text-gray-800'
                                                            }`}
                                                        >
                                                            {staff.role_type}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                        {staff.department || '—'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                        {new Date(staff.created_at).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric',
                                                        })}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                                        <button
                                                            onClick={() =>
                                                                handleDeleteStaff(staff.id, staff.name)
                                                            }
                                                            className="px-3 py-2 rounded-lg text-xs font-bold bg-red-100 text-red-700 hover:bg-red-200 transition"
                                                        >
                                                            Delete
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
