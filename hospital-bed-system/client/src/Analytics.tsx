import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface AnalyticsData {
    totalBeds: number;
    availableBeds: number;
    occupiedBeds: number;
    bedsNeedingCleaning: number;
    bedsInMaintenance: number;
    occupancyRate: number;
    pendingAdmissions: number;
    approvedAdmissions: number;
    rejectedAdmissions: number;
    dischargedToday: number;
    wardStats: Array<{
        name: string;
        type: string;
        beds: number;
        available: number;
        occupied: number;
        occupancyRate: number;
    }>;
}

export default function Analytics() {
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                // Fetch beds data
                const bedsRes = await apiClient.get('/beds');
                const beds = bedsRes.data;

                // Fetch pending admissions
                const admissionsRes = await apiClient.get('/admissions/pending');
                const admissions = admissionsRes.data;

                // Calculate analytics
                const totalBeds = beds.length;
                const availableBeds = beds.filter((b: any) => b.status === 'Available').length;
                const occupiedBeds = beds.filter((b: any) => b.status === 'Occupied').length;
                const bedsNeedingCleaning = beds.filter((b: any) => b.status === 'Needs Cleaning').length;
                const bedsInMaintenance = beds.filter((b: any) => b.status === 'Maintenance').length;
                const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

                const pendingAdmissions = admissions.filter(
                    (a: any) => a.status.includes('Pending')
                ).length;
                const approvedAdmissions = admissions.filter(
                    (a: any) => a.status === 'Assigned'
                ).length;
                const rejectedAdmissions = admissions.filter(
                    (a: any) => a.status === 'Rejected'
                ).length;

                // Group beds by ward for ward stats
                const wardMap = new Map<string, any>();
                beds.forEach((bed: any) => {
                    if (!wardMap.has(bed.ward_name)) {
                        wardMap.set(bed.ward_name, {
                            name: bed.ward_name,
                            type: bed.ward_type,
                            beds: 0,
                            available: 0,
                            occupied: 0,
                        });
                    }
                    const ward = wardMap.get(bed.ward_name);
                    ward.beds += 1;
                    if (bed.status === 'Available') ward.available += 1;
                    if (bed.status === 'Occupied') ward.occupied += 1;
                });

                const wardStats = Array.from(wardMap.values()).map((ward) => ({
                    ...ward,
                    occupancyRate: ward.beds > 0 ? Math.round((ward.occupied / ward.beds) * 100) : 0,
                }));

                setAnalytics({
                    totalBeds,
                    availableBeds,
                    occupiedBeds,
                    bedsNeedingCleaning,
                    bedsInMaintenance,
                    occupancyRate,
                    pendingAdmissions,
                    approvedAdmissions,
                    rejectedAdmissions,
                    dischargedToday: 0, // Would need API support
                    wardStats: wardStats.sort((a, b) => a.name.localeCompare(b.name)),
                });
            } catch (err: any) {
                console.error('Failed to fetch analytics:', err);
                setError('Failed to load analytics data');
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
        const interval = setInterval(fetchAnalytics, 60000); // Update every minute
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Hospital Analytics</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Real-time hospital statistics and insights</p>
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
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading analytics...</p>
                        </div>
                    ) : error ? (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl text-center mb-8 font-medium">
                            {error}
                        </div>
                    ) : analytics ? (
                        <>
                            {/* Key Metrics Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                                {/* Total Beds */}
                                <div className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium mb-1">Total Beds</p>
                                            <p className="text-4xl font-bold text-gray-900">{analytics.totalBeds}</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center text-xl">
                                            🛏️
                                        </div>
                                    </div>
                                </div>

                                {/* Available Beds */}
                                <div className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium mb-1">Available Beds</p>
                                            <p className="text-4xl font-bold text-emerald-600">{analytics.availableBeds}</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center text-xl">
                                            ✅
                                        </div>
                                    </div>
                                </div>

                                {/* Occupancy Rate */}
                                <div className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium mb-1">Occupancy Rate</p>
                                            <p className="text-4xl font-bold text-blue-600">{analytics.occupancyRate}%</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center text-xl">
                                            📊
                                        </div>
                                    </div>
                                </div>

                                {/* Pending Admissions */}
                                <div className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium mb-1">Pending Admissions</p>
                                            <p className="text-4xl font-bold text-amber-600">{analytics.pendingAdmissions}</p>
                                        </div>
                                        <div className="w-12 h-12 rounded-lg bg-amber-100 flex items-center justify-center text-xl">
                                            ⏳
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Secondary Metrics */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
                                {/* Occupied Beds */}
                                <div className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium mb-1">Occupied Beds</p>
                                            <p className="text-3xl font-bold text-rose-600">{analytics.occupiedBeds}</p>
                                        </div>
                                        <div className="text-3xl">🏥</div>
                                    </div>
                                </div>

                                {/* Beds Needing Cleaning */}
                                <div className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium mb-1">Needs Cleaning</p>
                                            <p className="text-3xl font-bold text-yellow-600">{analytics.bedsNeedingCleaning}</p>
                                        </div>
                                        <div className="text-3xl">🧹</div>
                                    </div>
                                </div>

                                {/* Under Maintenance */}
                                <div className="bg-white rounded-xl border border-gray-200/50 p-6 hover:shadow-lg transition-all">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium mb-1">Under Maintenance</p>
                                            <p className="text-3xl font-bold text-gray-600">{analytics.bedsInMaintenance}</p>
                                        </div>
                                        <div className="text-3xl">🔧</div>
                                    </div>
                                </div>
                            </div>

                            {/* Admission Statistics */}
                            <div className="bg-white rounded-2xl border border-gray-200/50 p-8 mb-10">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">Admission Status</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                    <div className="text-center">
                                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 mb-4">
                                            <p className="text-3xl font-bold text-amber-600">{analytics.pendingAdmissions}</p>
                                        </div>
                                        <p className="text-gray-700 font-semibold">Pending</p>
                                        <p className="text-sm text-gray-500">Awaiting approval</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
                                            <p className="text-3xl font-bold text-emerald-600">{analytics.approvedAdmissions}</p>
                                        </div>
                                        <p className="text-gray-700 font-semibold">Approved</p>
                                        <p className="text-sm text-gray-500">Assigned to beds</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-100 mb-4">
                                            <p className="text-3xl font-bold text-rose-600">{analytics.rejectedAdmissions}</p>
                                        </div>
                                        <p className="text-gray-700 font-semibold">Rejected</p>
                                        <p className="text-sm text-gray-500">Not approved</p>
                                    </div>
                                </div>
                            </div>

                            {/* Ward Statistics Table */}
                            <div className="bg-white rounded-2xl border border-gray-200/50 overflow-hidden">
                                <div className="px-8 py-6 border-b border-gray-200/50">
                                    <h2 className="text-2xl font-bold text-gray-900">Ward Statistics</h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200/50">
                                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                            <tr>
                                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                    Ward Name
                                                </th>
                                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                    Type
                                                </th>
                                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                    Total Beds
                                                </th>
                                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                    Available
                                                </th>
                                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                    Occupied
                                                </th>
                                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-widest">
                                                    Occupancy Rate
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200/50">
                                            {analytics.wardStats.map((ward, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/50 transition">
                                                    <td className="px-8 py-4 whitespace-nowrap">
                                                        <p className="font-semibold text-gray-900">{ward.name}</p>
                                                    </td>
                                                    <td className="px-8 py-4 whitespace-nowrap">
                                                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold">
                                                            {ward.type}
                                                        </span>
                                                    </td>
                                                    <td className="px-8 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                                        {ward.beds}
                                                    </td>
                                                    <td className="px-8 py-4 whitespace-nowrap text-sm font-bold text-emerald-600">
                                                        {ward.available}
                                                    </td>
                                                    <td className="px-8 py-4 whitespace-nowrap text-sm font-bold text-rose-600">
                                                        {ward.occupied}
                                                    </td>
                                                    <td className="px-8 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-20 bg-gray-200 rounded-full h-2">
                                                                <div
                                                                    className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-2 rounded-full"
                                                                    style={{ width: `${ward.occupancyRate}%` }}
                                                                ></div>
                                                            </div>
                                                            <span className="text-xs font-bold text-gray-900 w-12 text-right">
                                                                {ward.occupancyRate}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    ) : null}
                </main>
            </div>
        </div>
    );
}
