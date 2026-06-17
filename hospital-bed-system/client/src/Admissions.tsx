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
    requested_by_doctor?: string;
}

export default function Admissions() {
    const [admissions, setAdmissions] = useState<Admission[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<number | null>(null);
    const [filterStatus, setFilterStatus] = useState('All');

    const userRole = localStorage.getItem('role')?.toLowerCase() || '';

    const filteredAdmissions =
        filterStatus === 'All'
            ? admissions
            : admissions.filter((a) => a.status === filterStatus);

    const fetchAdmissions = async () => {
        try {
            const res = await apiClient.get('/admissions/pending');
            setAdmissions(res.data);
        } catch (err: any) {
            console.error('Failed to fetch admissions:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmissions();
        const interval = setInterval(fetchAdmissions, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleAction = async (admissionId: number, action: 'approve' | 'reject' | 'discharge') => {
        setProcessingId(admissionId);
        try {
            let endpoint = '';

            if (action === 'approve') {
                endpoint = `/admissions/${admissionId}/approve`;
            } else if (action === 'reject') {
                endpoint = `/admissions/${admissionId}/reject`;
            } else if (action === 'discharge') {
                endpoint = `/admissions/${admissionId}/discharge`;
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

    const statusDotColor = (status: string) => {
        if (status.includes('Pending')) return 'bg-amber-500';
        if (status === 'Assigned') return 'bg-emerald-500';
        if (status === 'Rejected') return 'bg-rose-500';
        return 'bg-gray-400';
    };

    const statusBgColor = (status: string) => {
        if (status.includes('Pending')) return 'bg-amber-100 text-amber-800';
        if (status === 'Assigned') return 'bg-emerald-100 text-emerald-800';
        if (status === 'Rejected') return 'bg-rose-100 text-rose-800';
        return 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admissions</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                View and manage patient admission requests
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

                {/* Filter */}
                <div className="sticky top-20 z-9 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 sm:px-6 lg:px-8 py-3 shadow-sm">
                    <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-sm font-semibold text-gray-700">Filter:</span>
                        {['All', 'Pending', 'Pending Doctor Approval', 'Assigned', 'Rejected'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                                    filterStatus === status
                                        ? 'bg-blue-600 text-white shadow-md'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <main className="pt-40 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading admissions...</p>
                        </div>
                    ) : (
                        <>
                            <div className="mb-6">
                                <h2 className="text-xl font-bold text-gray-900">Admission Requests</h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {filteredAdmissions.length} of {admissions.length} requests
                                </p>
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
                                                {(userRole.includes('doctor') || userRole.includes('administrator')) && (
                                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                        Actions
                                                    </th>
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200/50">
                                            {filteredAdmissions.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={
                                                            (userRole.includes('doctor') || userRole.includes('administrator'))
                                                                ? 6
                                                                : 5
                                                        }
                                                        className="px-6 py-16 text-center"
                                                    >
                                                        <p className="text-gray-500 text-sm font-medium">
                                                            No admissions found
                                                        </p>
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredAdmissions.map((admission) => (
                                                    <tr key={admission.id} className="hover:bg-blue-50/30 transition-colors duration-150">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="text-sm font-semibold text-gray-900">
                                                                {admission.patient_name}
                                                            </div>
                                                            <div className="text-xs text-gray-500 font-medium mt-0.5">
                                                                ID: {admission.patient_id}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                                                            <span className="px-3 py-1 bg-gray-100 rounded-full text-xs">
                                                                {admission.required_ward_type}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span
                                                                className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${statusBgColor(
                                                                    admission.status
                                                                )}`}
                                                            >
                                                                {admission.status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                                                            {new Date(admission.request_time).toLocaleDateString('en-US', {
                                                                year: 'numeric',
                                                                month: 'short',
                                                                day: 'numeric',
                                                            })}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                                                            {admission.notes || '—'}
                                                        </td>
                                                        {(userRole.includes('doctor') || userRole.includes('administrator')) && (
                                                            <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                                                                {admission.status.includes('Pending') && (
                                                                    <div className="flex justify-end items-center gap-2">
                                                                        {!admission.status.includes('Doctor Approval') && (
                                                                            <>
                                                                                <button
                                                                                    onClick={() =>
                                                                                        handleAction(admission.id, 'approve')
                                                                                    }
                                                                                    disabled={processingId === admission.id}
                                                                                    className={`px-3 py-2 rounded-lg text-xs font-bold transition min-w-[75px] ${
                                                                                        processingId === admission.id
                                                                                            ? 'bg-gray-300 cursor-not-allowed text-gray-600'
                                                                                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm hover:shadow-md'
                                                                                    }`}
                                                                                >
                                                                                    {processingId === admission.id ? '...' : 'Approve'}
                                                                                </button>

                                                                                <button
                                                                                    onClick={() =>
                                                                                        handleAction(admission.id, 'reject')
                                                                                    }
                                                                                    disabled={processingId === admission.id}
                                                                                    className={`px-3 py-2 rounded-lg text-xs font-bold transition min-w-[75px] ${
                                                                                        processingId === admission.id
                                                                                            ? 'bg-gray-300 cursor-not-allowed text-gray-600'
                                                                                            : 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm hover:shadow-md'
                                                                                    }`}
                                                                                >
                                                                                    {processingId === admission.id ? '...' : 'Reject'}
                                                                                </button>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {admission.status === 'Assigned' &&
                                                                    userRole.includes('doctor') && (
                                                                        <button
                                                                            onClick={() =>
                                                                                handleAction(admission.id, 'discharge')
                                                                            }
                                                                            disabled={processingId === admission.id}
                                                                            className={`px-3 py-2 rounded-lg text-xs font-bold transition min-w-[75px] ${
                                                                                processingId === admission.id
                                                                                    ? 'bg-gray-300 cursor-not-allowed text-gray-600'
                                                                                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md'
                                                                            }`}
                                                                        >
                                                                            {processingId === admission.id ? '...' : 'Discharge'}
                                                                        </button>
                                                                    )}
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
