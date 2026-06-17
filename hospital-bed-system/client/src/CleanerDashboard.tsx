import { useEffect, useState } from 'react';
import apiClient from './config/api';
import Sidebar from './components/Sidebar';

interface Bed {
    id: number;
    bed_number: string;
    status: string;
    ward_name: string;
    ward_type: string;
}

export default function CleanerDashboard() {
    const [beds, setBeds] = useState<Bed[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingBedId, setUpdatingBedId] = useState<number | null>(null);

    const needsCleaningCount = beds.filter(b => b.status === 'Needs Cleaning').length;
    const cleanedCount = beds.filter(b => b.status === 'Available').length;

    const fetchBeds = async () => {
        try {
            const res = await apiClient.get('/beds');
            setBeds(res.data);
        } catch (err: any) {
            setError('Failed to load beds');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBeds();
        const interval = setInterval(fetchBeds, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleMarkCleaned = async (bedId: number) => {
        setUpdatingBedId(bedId);
        try {
            await apiClient.put(`/beds/${bedId}/status`, { status: 'Available' });
            alert('Bed marked as available');
            fetchBeds();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to update bed');
        } finally {
            setUpdatingBedId(null);
        }
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Cleaner Dashboard</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Mark beds as clean and available for new patients</p>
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
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-lg border border-amber-200/50">
                            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600 font-medium">Needs Cleaning</p>
                                <p className="text-xl font-bold text-gray-900">{needsCleaningCount}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-lg border border-emerald-200/50">
                            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600 font-medium">Cleaned Today</p>
                                <p className="text-xl font-bold text-gray-900">{cleanedCount}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <main className="pt-48 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
                    {loading && (
                        <div className="flex flex-col items-center justify-center py-40">
                            <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                            <p className="text-gray-500 font-medium">Loading beds...</p>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl text-center mb-8 font-medium">
                            {error}
                        </div>
                    )}

                    {!loading && !error && (
                        <>
                            <div className="mb-6">
                                <h2 className="text-lg font-semibold text-gray-900">Beds Pending Cleaning</h2>
                                <p className="text-sm text-gray-500 mt-1">Complete cleaning and mark beds as available</p>
                            </div>

                            {beds.filter(b => b.status === 'Needs Cleaning').length === 0 ? (
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 p-12 text-center">
                                    <div className="mb-4">
                                        <svg className="w-16 h-16 text-emerald-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-600 font-medium text-lg">All caught up!</p>
                                    <p className="text-gray-500 mt-2">No beds need cleaning at this time.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
                                    {beds
                                        .filter(b => b.status === 'Needs Cleaning')
                                        .map((bed) => (
                                            <div
                                                key={bed.id}
                                                className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl border border-amber-200/50 overflow-hidden hover:shadow-lg transition-all duration-200"
                                            >
                                                <div className="p-5">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <h3 className="font-bold text-lg text-gray-900">{bed.bed_number}</h3>
                                                            <p className="text-xs text-gray-600 mt-1 font-medium">{bed.ward_name}</p>
                                                            <p className="text-xs text-gray-500 mt-0.5">{bed.ward_type}</p>
                                                        </div>
                                                        <span className="px-3 py-1.5 bg-amber-500/20 text-amber-700 rounded-full text-xs font-bold">
                                                            Dirty
                                                        </span>
                                                    </div>

                                                    <button
                                                        onClick={() => handleMarkCleaned(bed.id)}
                                                        disabled={updatingBedId === bed.id}
                                                        className={`w-full mt-4 py-2.5 px-4 rounded-lg text-white text-sm font-semibold transition-all duration-200 ${updatingBedId === bed.id
                                                                ? 'bg-gray-400 cursor-not-allowed'
                                                                : 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-md hover:shadow-lg'
                                                            }`}
                                                    >
                                                        {updatingBedId === bed.id ? 'Marking...' : 'Mark as Clean'}
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            )}

                            {/* Recently Cleaned Beds */}
                            {cleanedCount > 0 && (
                                <div className="mt-12">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Beds (Cleaned)</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                                        {beds
                                            .filter(b => b.status === 'Available')
                                            .map((bed) => (
                                                <div
                                                    key={bed.id}
                                                    className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-lg border border-emerald-200/50 p-4"
                                                >
                                                    <h4 className="font-semibold text-gray-900">{bed.bed_number}</h4>
                                                    <p className="text-xs text-gray-600 mt-1">{bed.ward_name}</p>
                                                    <span className="inline-block mt-3 px-2 py-1 bg-emerald-500/20 text-emerald-700 rounded text-xs font-bold">
                                                        ✓ Ready
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
