import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface Admission {
    id: number;
    required_ward_type: string;
    status: string;
    request_time: string;
    notes?: string;
    assigned_time?: string;
    discharge_time?: string;
}

export default function PatientDashboard() {
    const [admissions, setAdmissions] = useState<Admission[]>([]);
    const [loading, setLoading] = useState(true);

    // Form for new request
    const [formData, setFormData] = useState({
        wardType: 'General',
        notes: '',
    });

    const [formSubmitting, setFormSubmitting] = useState(false);
    const [formSuccess, setFormSuccess] = useState('');
    const [formError, setFormError] = useState('');

    const fetchMyAdmissions = async () => {
        try {
            const res = await apiClient.get('/admissions/my-requests');
            setAdmissions(res.data);
        } catch (err: any) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyAdmissions();
        const interval = setInterval(fetchMyAdmissions, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleCreateRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormSubmitting(true);
        setFormSuccess('');
        setFormError('');

        try {
            await apiClient.post('/admissions/request', {
                requiredWardType: formData.wardType,
                notes: formData.notes.trim() || undefined,
            });

            setFormSuccess('Request submitted successfully');
            setFormData({ wardType: 'General', notes: '' });
            fetchMyAdmissions();
        } catch (err: any) {
            setFormError(err.response?.data?.error || 'Failed to create request');
        } finally {
            setFormSubmitting(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Patient Dashboard</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Manage your admission requests and status</p>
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

                {/* Main content */}
                <main className="pt-24 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
                    {/* New Request Form */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-7 mb-10">
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Request New Admission</h2>
                            <p className="text-sm text-gray-500 mt-1">Submit your admission request below</p>
                        </div>

                        <form onSubmit={handleCreateRequest} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ward Type *</label>
                                    <select
                                        name="wardType"
                                        value={formData.wardType}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                        required
                                    >
                                        <option value="General">General</option>
                                        <option value="ICU">ICU</option>
                                        <option value="Isolation">Isolation</option>
                                        <option value="Pediatric">Pediatric</option>
                                    </select>
                                </div>

                                <div></div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Medical Notes</label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition resize-none"
                                    rows={3}
                                    placeholder="Describe your condition, symptoms, or any additional information..."
                                />
                            </div>

                            {formError && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-lg text-sm font-medium">
                                    {formError}
                                </div>
                            )}

                            {formSuccess && (
                                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-5 py-3 rounded-lg text-sm font-medium">
                                    {formSuccess}
                                </div>
                            )}

                            <div className="flex justify-end pt-2">
                                <button
                                    type="submit"
                                    disabled={formSubmitting}
                                    className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg"
                                >
                                    {formSubmitting ? 'Submitting...' : 'Submit Request'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* My Requests */}
                    <div>
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-gray-900">My Admission Requests</h2>
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200/50">
                                    <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Ward Type
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Status
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Requested On
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Notes
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                Assigned Date
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200/50">
                                        {loading ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-16 text-center">
                                                    <div className="flex flex-col items-center justify-center">
                                                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-200 border-t-blue-600 mb-3"></div>
                                                        <p className="text-gray-500 text-sm">Loading your requests...</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : admissions.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-16 text-center">
                                                    <p className="text-gray-500 text-sm font-medium">You have no admission requests yet.</p>
                                                </td>
                                            </tr>
                                        ) : (
                                            admissions.map((ad) => (
                                                <tr key={ad.id} className="hover:bg-blue-50/30 transition-colors duration-150">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-700">{ad.required_ward_type}</span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${ad.status.includes('Pending')
                                                            ? 'bg-amber-100 text-amber-800'
                                                            : ad.status === 'Assigned'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : ad.status === 'Discharged'
                                                                    ? 'bg-blue-100 text-blue-800'
                                                                    : 'bg-rose-100 text-rose-800'
                                                            }`}>
                                                            {ad.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                                                        {new Date(ad.request_time).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric',
                                                        })}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                                                        {ad.notes || '—'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                                                        {ad.assigned_time
                                                            ? new Date(ad.assigned_time).toLocaleDateString('en-US', {
                                                                year: 'numeric',
                                                                month: 'short',
                                                                day: 'numeric',
                                                            })
                                                            : '—'}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
