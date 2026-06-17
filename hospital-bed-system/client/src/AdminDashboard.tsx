import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface Admission {
    id: number;
    patient_name: string;
    required_ward_type: string;
    status: string;
    request_time: string;
}

interface Bed {
    id: number;
    bed_number: string;
    status: string;
    ward_name: string;
    ward_type: string;
}

export default function AdminDashboard() {
    const [admissions, setAdmissions] = useState<Admission[]>([]);
    const [beds, setBeds] = useState<Bed[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const bedStatuses = {
        Available: beds.filter(b => b.status === 'Available').length,
        Occupied: beds.filter(b => b.status === 'Occupied').length,
        'Needs Cleaning': beds.filter(b => b.status === 'Needs Cleaning').length,
        Maintenance: beds.filter(b => b.status === 'Maintenance').length,
    };

    const admissionStatuses = {
        pending: admissions.filter(a => a.status.includes('Pending')).length,
        assigned: admissions.filter(a => a.status === 'Assigned').length,
        discharged: admissions.filter(a => a.status === 'Discharged').length,
        rejected: admissions.filter(a => a.status === 'Rejected').length,
    };

    const fetchData = async () => {
        try {
            const [bedsRes, admissionsRes] = await Promise.all([
                apiClient.get('/beds'),
                apiClient.get('/admissions/pending'),
            ]);

            setBeds(bedsRes.data);
            setAdmissions(admissionsRes.data);
        } catch (err: any) {
            setError('Failed to load data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    const occupancyRate = beds.length > 0 ? Math.round((bedStatuses.Occupied / beds.length) * 100) : 0;

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Hospital system overview and management</p>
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
                <main className="pt-24 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading system data...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl text-center mb-8 font-medium">
                            {error}
                        </div>
                    ) : (
                        <>
                            {/* Key Metrics */}
                            <div className="mb-8">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">System Overview</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                                    {/* Total Beds */}
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-600 font-medium">Total Beds</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-1">{beds.length}</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Occupancy */}
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-600 font-medium">Occupancy Rate</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-1">{occupancyRate}%</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-lg bg-rose-100 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pending Admissions */}
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-600 font-medium">Pending</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-1">{admissionStatuses.pending}</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Assigned */}
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-600 font-medium">Assigned</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-1">{admissionStatuses.assigned}</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Available */}
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-gray-600 font-medium">Available Beds</p>
                                                <p className="text-3xl font-bold text-gray-900 mt-1">{bedStatuses.Available}</p>
                                            </div>
                                            <div className="w-12 h-12 rounded-lg bg-sky-100 flex items-center justify-center">
                                                <svg className="w-6 h-6 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bed Status Breakdown */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                                {/* Bed Status Cards */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Bed Status Breakdown</h3>
                                    <div className="space-y-3">
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                                    <span className="text-gray-700 font-medium">Available</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{bedStatuses.Available}</span>
                                            </div>
                                        </div>
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                                                    <span className="text-gray-700 font-medium">Occupied</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{bedStatuses.Occupied}</span>
                                            </div>
                                        </div>
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                                    <span className="text-gray-700 font-medium">Needs Cleaning</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{bedStatuses['Needs Cleaning']}</span>
                                            </div>
                                        </div>
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-sky-500"></div>
                                                    <span className="text-gray-700 font-medium">Maintenance</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{bedStatuses.Maintenance}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Admission Status Breakdown */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Admission Status Breakdown</h3>
                                    <div className="space-y-3">
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                                    <span className="text-gray-700 font-medium">Pending</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{admissionStatuses.pending}</span>
                                            </div>
                                        </div>
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                                    <span className="text-gray-700 font-medium">Assigned</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{admissionStatuses.assigned}</span>
                                            </div>
                                        </div>
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                                    <span className="text-gray-700 font-medium">Discharged</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{admissionStatuses.discharged}</span>
                                            </div>
                                        </div>
                                        <div className="bg-white rounded-xl border border-gray-200/60 p-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                                                    <span className="text-gray-700 font-medium">Rejected</span>
                                                </div>
                                                <span className="text-2xl font-bold text-gray-900">{admissionStatuses.rejected}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Pending Admissions List */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Pending Admissions</h3>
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
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200/50">
                                                {admissions.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={4} className="px-6 py-8 text-center">
                                                            <p className="text-gray-500 text-sm font-medium">No pending admissions</p>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    admissions.slice(0, 10).map((ad) => (
                                                        <tr key={ad.id} className="hover:bg-blue-50/30 transition-colors duration-150">
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm font-semibold text-gray-900">{ad.patient_name}</div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-700">
                                                                    {ad.required_ward_type}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${ad.status.includes('Pending')
                                                                    ? 'bg-amber-100 text-amber-800'
                                                                    : ad.status === 'Assigned'
                                                                        ? 'bg-emerald-100 text-emerald-800'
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
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
