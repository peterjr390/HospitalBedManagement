import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface Admission {
    id: number;
    patient_name: string;
    patient_id: string;
    required_ward_type: string;
    status: string;
    request_time: string;
    notes?: string;
}

export default function DoctorDashboard() {
    const [admissions, setAdmissions] = useState<Admission[]>([]);
    const [processingId, setProcessingId] = useState<number | null>(null);

    // Form state for creating new request
    const [formData, setFormData] = useState({
        patientEmail: '',
        wardType: 'General',
        notes: '',
    });
    const [formSubmitting, setFormSubmitting] = useState(false);
    const [formSuccess, setFormSuccess] = useState('');
    const [formError, setFormError] = useState('');

    const pendingCount = admissions.filter(a => a.status.includes('Pending')).length;
    const assignedCount = admissions.filter(a => a.status === 'Assigned').length;

    const fetchAdmissions = async () => {
        try {
            const res = await apiClient.get('/admissions/pending');
            setAdmissions(res.data);
        } catch (err: any) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchAdmissions();
        const interval = setInterval(fetchAdmissions, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleAction = async (admissionId: number, action: 'approve' | 'reject') => {
        setProcessingId(admissionId);
        try {
            let endpoint = '';

            if (action === 'approve') {
                endpoint = `/admissions/${admissionId}/approve`;
            } else if (action === 'reject') {
                endpoint = `/admissions/${admissionId}/reject`;
            }

            const res = await apiClient.put(endpoint, {});

            alert(res.data.message || `${action} successful`);
            fetchAdmissions();
        } catch (err: any) {
            alert(err.response?.data?.error || `Failed to ${action}`);
        } finally {
            setProcessingId(null);
        }
    };

    const handleCreateRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormSubmitting(true);
        setFormSuccess('');
        setFormError('');

        try {
            const patientRes = await apiClient.get(`/users/by-email/${formData.patientEmail}`);
            const patientId = patientRes.data.id;

            await apiClient.post('/admissions/request', {
                patientId,
                requiredWardType: formData.wardType,
                notes: formData.notes,
            });

            setFormSuccess('Admission request created successfully');
            setFormData({ patientEmail: '', wardType: 'General', notes: '' });
            fetchAdmissions();
        } catch (err: any) {
            setFormError(err.response?.data?.error || 'Failed to create request');
        } finally {
            setFormSubmitting(false);
        }
    };

    const statusDotColor = (status: string) => {
        if (status.includes('Pending')) return 'bg-amber-500';
        if (status === 'Assigned') return 'bg-emerald-500';
        return 'bg-gray-400';
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Doctor Dashboard</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Review and approve patient admission requests</p>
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

                {/* Statistics */}
                <div className="sticky top-20 z-9 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 sm:px-6 lg:px-8 py-4 shadow-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-lg border border-amber-200/50">
                            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                <span className={`w-3 h-3 rounded-full ${statusDotColor('Pending')}`}></span>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600 font-medium">Pending</p>
                                <p className="text-xl font-bold text-gray-900">{pendingCount}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-lg border border-emerald-200/50">
                            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                <span className={`w-3 h-3 rounded-full ${statusDotColor('Assigned')}`}></span>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600 font-medium">Assigned</p>
                                <p className="text-xl font-bold text-gray-900">{assignedCount}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main content */}
                <main className="pt-48 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
                    {/* Create Admission Request Form */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-7 mb-10">
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Create New Admission Request</h2>
                            <p className="text-sm text-gray-500 mt-1">Request admission for a patient</p>
                        </div>

                        <form onSubmit={handleCreateRequest} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Patient Email *</label>
                                    <input
                                        type="email"
                                        value={formData.patientEmail}
                                        onChange={(e) => setFormData({ ...formData, patientEmail: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                        placeholder="patient@example.com"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Ward Type *</label>
                                    <select
                                        value={formData.wardType}
                                        onChange={(e) => setFormData({ ...formData, wardType: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition"
                                    >
                                        <option value="General">General</option>
                                        <option value="ICU">ICU</option>
                                        <option value="Isolation">Isolation</option>
                                        <option value="Pediatric">Pediatric</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Clinical Notes</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none hover:border-gray-400 transition resize-none"
                                    rows={2}
                                    placeholder="Enter any additional clinical notes..."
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
                                    {formSubmitting ? 'Creating...' : 'Create Request'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Admissions Table */}
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Admission Requests</h2>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200/50">
                                <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                            Patient
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                            Ward Type
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                            Status
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                            Requested
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                            Notes
                                        </th>
                                        <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-widest">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200/50">
                                    {admissions.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-16 text-center">
                                                <p className="text-gray-500 text-sm font-medium">No pending admissions at this time.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        admissions.map((ad) => (
                                            <tr key={ad.id} className="hover:bg-blue-50/30 transition-colors duration-150">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-semibold text-gray-900">{ad.patient_name}</div>
                                                    <div className="text-xs text-gray-500 font-medium mt-0.5">ID: {ad.patient_id}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                                                    <span className="px-3 py-1 bg-gray-100 rounded-full text-xs">{ad.required_ward_type}</span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${ad.status.includes('Pending')
                                                        ? 'bg-amber-100 text-amber-800'
                                                        : 'bg-emerald-100 text-emerald-800'
                                                        }`}>
                                                        {ad.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                                                    {new Date(ad.request_time).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric',
                                                    })}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                                                    {ad.notes || '—'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                                                    {ad.status.includes('Pending') && (
                                                        <div className="flex justify-end items-center gap-2">
                                                            <button
                                                                onClick={() => handleAction(ad.id, 'approve')}
                                                                disabled={processingId === ad.id}
                                                                className={`px-4 py-2 rounded-lg text-xs font-bold transition min-w-[75px] ${processingId === ad.id
                                                                    ? 'bg-gray-300 cursor-not-allowed text-gray-600'
                                                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow-md'
                                                                    }`}
                                                            >
                                                                {processingId === ad.id ? '...' : 'Approve'}
                                                            </button>

                                                            <button
                                                                onClick={() => handleAction(ad.id, 'reject')}
                                                                disabled={processingId === ad.id}
                                                                className={`px-4 py-2 rounded-lg text-xs font-bold transition min-w-[75px] ${processingId === ad.id
                                                                    ? 'bg-gray-300 cursor-not-allowed text-gray-600'
                                                                    : 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm hover:shadow-md'
                                                                    }`}
                                                            >
                                                                {processingId === ad.id ? '...' : 'Reject'}
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
