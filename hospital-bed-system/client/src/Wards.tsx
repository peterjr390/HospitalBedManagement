import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface Ward {
    id: number;
    name: string;
    type: string;
    capacity: number;
    description?: string;
    bed_count: number;
    available_beds: number;
    occupied_beds: number;
}

interface NewWardForm {
    name: string;
    type: 'General' | 'ICU' | 'Isolation' | 'Pediatric' | 'Maternity' | 'Surgery';
    capacity: number;
    description: string;
}

export default function Wards() {
    const [wards, setWards] = useState<Ward[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const [formData, setFormData] = useState<NewWardForm>({
        name: '',
        type: 'General',
        capacity: 10,
        description: '',
    });

    const wardTypes = ['General', 'ICU', 'Isolation', 'Pediatric', 'Maternity', 'Surgery'];

    const fetchWards = async () => {
        try {
            const res = await apiClient.get('/admin/wards');
            setWards(res.data);
        } catch (err: any) {
            console.error('Failed to fetch wards:', err);
            setError('Failed to load wards');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWards();
        const interval = setInterval(fetchWards, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'capacity' ? parseInt(value) : value,
        }));
    };

    const handleAddWard = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            await apiClient.post('/admin/wards', {
                name: formData.name,
                type: formData.type,
                capacity: formData.capacity,
                description: formData.description || null,
            });

            setSuccess('Ward created successfully!');
            setFormData({
                name: '',
                type: 'General',
                capacity: 10,
                description: '',
            });
            setShowAddForm(false);
            fetchWards();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to create ward');
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateWard = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        setSuccess('');

        try {
            await apiClient.put(`/admin/wards/${editingId}`, {
                name: formData.name,
                type: formData.type,
                capacity: formData.capacity,
                description: formData.description || null,
            });

            setSuccess('Ward updated successfully!');
            setEditingId(null);
            setFormData({
                name: '',
                type: 'General',
                capacity: 10,
                description: '',
            });
            fetchWards();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to update ward');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditWard = (ward: Ward) => {
        setFormData({
            name: ward.name,
            type: ward.type as any,
            capacity: ward.capacity,
            description: ward.description || '',
        });
        setEditingId(ward.id);
    };

    const handleDeleteWard = async (wardId: number, wardName: string) => {
        if (!confirm(`Are you sure you want to delete the ward "${wardName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await apiClient.delete(`/admin/wards/${wardId}`);
            setSuccess('Ward deleted successfully');
            fetchWards();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to delete ward');
        }
    };

    const getTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            General: 'bg-blue-100 text-blue-800',
            ICU: 'bg-red-100 text-red-800',
            Isolation: 'bg-yellow-100 text-yellow-800',
            Pediatric: 'bg-pink-100 text-pink-800',
            Maternity: 'bg-purple-100 text-purple-800',
            Surgery: 'bg-green-100 text-green-800',
        };
        return colors[type] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Ward Management</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Create and manage hospital wards</p>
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
                    {/* Action Button */}
                    {!editingId && (
                        <div className="mb-8">
                            <button
                                onClick={() => setShowAddForm(!showAddForm)}
                                className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg"
                            >
                                {showAddForm ? 'Cancel' : '+ Create New Ward'}
                            </button>
                        </div>
                    )}

                    {/* Add/Edit Form */}
                    {(showAddForm || editingId) && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-7 mb-10">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">
                                {editingId ? 'Edit Ward' : 'Create New Ward'}
                            </h2>

                            {error && (
                                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-lg text-sm font-medium">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={editingId ? handleUpdateWard : handleAddWard} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Ward Name *
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            placeholder="e.g., ICU Unit A"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Ward Type *
                                        </label>
                                        <select
                                            name="type"
                                            value={formData.type}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                        >
                                            {wardTypes.map((type) => (
                                                <option key={type} value={type}>
                                                    {type}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Capacity (Number of Beds) *
                                        </label>
                                        <input
                                            type="number"
                                            name="capacity"
                                            value={formData.capacity}
                                            onChange={handleInputChange}
                                            min="1"
                                            placeholder="10"
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Ward details and notes..."
                                        rows={3}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition resize-none"
                                    />
                                </div>

                                <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowAddForm(false);
                                            setEditingId(null);
                                            setFormData({
                                                name: '',
                                                type: 'General',
                                                capacity: 10,
                                                description: '',
                                            });
                                        }}
                                        className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-semibold rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="px-8 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white text-sm font-semibold rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
                                    >
                                        {submitting ? 'Saving...' : editingId ? 'Update Ward' : 'Create Ward'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Messages */}
                    {success && !showAddForm && !editingId && (
                        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-4 rounded-lg text-sm font-medium">
                            {success}
                        </div>
                    )}

                    {/* Wards List */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading wards...</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {wards.length === 0 ? (
                                <p className="col-span-full text-center py-20 text-gray-500 text-lg">
                                    No wards found. Create your first ward!
                                </p>
                            ) : (
                                wards.map((ward) => (
                                    <div
                                        key={ward.id}
                                        className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all duration-200"
                                    >
                                        {/* Header */}
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">{ward.name}</h3>
                                                <span
                                                    className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${getTypeColor(
                                                        ward.type
                                                    )}`}
                                                >
                                                    {ward.type}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleEditWard(ward)}
                                                    className="px-3 py-2 text-xs font-bold bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteWard(ward.id, ward.name)}
                                                    className="px-3 py-2 text-xs font-bold bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>

                                        {/* Description */}
                                        {ward.description && (
                                            <p className="text-sm text-gray-600 mb-4">{ward.description}</p>
                                        )}

                                        {/* Stats */}
                                        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-200">
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-gray-900">{ward.bed_count || 0}</p>
                                                <p className="text-xs text-gray-600 mt-1">Total Beds</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-emerald-600">{ward.available_beds || 0}</p>
                                                <p className="text-xs text-gray-600 mt-1">Available</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-2xl font-bold text-rose-600">{ward.occupied_beds || 0}</p>
                                                <p className="text-xs text-gray-600 mt-1">Occupied</p>
                                            </div>
                                        </div>

                                        {/* Occupancy Rate */}
                                        <div className="mt-4">
                                            <div className="flex justify-between items-center mb-2">
                                                <p className="text-xs font-semibold text-gray-700">Occupancy Rate</p>
                                                <p className="text-xs font-bold text-gray-900">
                                                    {ward.bed_count > 0
                                                        ? Math.round(((ward.occupied_beds || 0) / ward.bed_count) * 100)
                                                        : 0}
                                                    %
                                                </p>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2 rounded-full transition-all duration-300"
                                                    style={{
                                                        width: `${
                                                            ward.bed_count > 0
                                                                ? ((ward.occupied_beds || 0) / ward.bed_count) * 100
                                                                : 0
                                                        }%`,
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
