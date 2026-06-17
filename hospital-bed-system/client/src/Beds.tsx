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

export default function Beds() {
    const [beds, setBeds] = useState<Bed[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [updatingBedId, setUpdatingBedId] = useState<number | null>(null);
    const [filterStatus, setFilterStatus] = useState('All');

    const userRole = localStorage.getItem('role')?.toLowerCase() || '';

    const statusCounts = beds.reduce(
        (acc, bed) => {
            acc[bed.status] = (acc[bed.status] || 0) + 1;
            return acc;
        },
        {} as Record<string, number>
    );

    const filteredBeds = filterStatus === 'All' ? beds : beds.filter(b => b.status === filterStatus);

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

    const handleStatusChange = async (bedId: number, newStatus: string) => {
        setUpdatingBedId(bedId);
        try {
            await apiClient.put(`/beds/${bedId}/status`, { status: newStatus });
            fetchBeds();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to update bed status');
        } finally {
            setUpdatingBedId(null);
        }
    };

    const statusStyles = {
        Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        Occupied: 'bg-rose-50 text-rose-700 border-rose-200',
        'Needs Cleaning': 'bg-amber-50 text-amber-700 border-amber-200',
        Maintenance: 'bg-sky-50 text-sky-700 border-sky-200',
    };

    const dotColors = {
        Available: 'bg-emerald-500',
        Occupied: 'bg-rose-500',
        'Needs Cleaning': 'bg-amber-500',
        Maintenance: 'bg-sky-500',
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <Sidebar />

            <div className="flex-1 ml-64">
                {/* Header */}
                <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 shadow-sm fixed top-0 left-64 right-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Bed Management</h1>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">Monitor and manage hospital beds</p>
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
                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-lg border border-emerald-200/50">
                            <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                                <span className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full ${dotColors.Available}`}></span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-gray-600 font-medium truncate">Available</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900">{statusCounts.Available || 0}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-gradient-to-br from-rose-50 to-rose-100/50 rounded-lg border border-rose-200/50">
                            <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-lg bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                                <span className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full ${dotColors.Occupied}`}></span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-gray-600 font-medium truncate">Occupied</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900">{statusCounts.Occupied || 0}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-lg border border-amber-200/50">
                            <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-lg bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                                <span className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full ${dotColors['Needs Cleaning']}`}></span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-gray-600 font-medium truncate">Cleaning</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900">{statusCounts['Needs Cleaning'] || 0}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-gradient-to-br from-sky-50 to-sky-100/50 rounded-lg border border-sky-200/50">
                            <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-lg bg-sky-500/20 flex items-center justify-center flex-shrink-0">
                                <span className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full ${dotColors.Maintenance}`}></span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs text-gray-600 font-medium truncate">Maintenance</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900">{statusCounts.Maintenance || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <div className="sticky top-48 z-8 bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-4 sm:px-6 lg:px-8 py-3 shadow-sm">
                    <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-sm font-semibold text-gray-700">Filter:</span>
                        {['All', 'Available', 'Occupied', 'Needs Cleaning', 'Maintenance'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${filterStatus === status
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
                <main className="pt-56 sm:pt-64 px-4 sm:px-6 lg:px-8 pb-12 max-w-7xl mx-auto w-full">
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
                                <h2 className="text-lg font-semibold text-gray-900">Bed Inventory</h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {filteredBeds.length} of {beds.length} beds
                                </p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
                                {filteredBeds.length === 0 ? (
                                    <p className="col-span-full text-center py-20 text-gray-500 text-lg">
                                        No beds found
                                    </p>
                                ) : (
                                    filteredBeds.map((bed) => (
                                        <div
                                            key={bed.id}
                                            className={`rounded-xl border transition-all duration-200 hover:shadow-lg hover:-translate-y-1 ${statusStyles[bed.status as keyof typeof statusStyles] || 'bg-gray-50'
                                                } overflow-hidden group`}
                                        >
                                            <div className="p-5 pb-3">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h3 className="font-bold text-lg text-gray-900">{bed.bed_number}</h3>
                                                        <p className="text-xs text-gray-600 mt-1 font-medium">
                                                            {bed.ward_name}
                                                        </p>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {bed.ward_type}
                                                        </p>
                                                    </div>
                                                    <span className="px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-gray-200 text-gray-800">
                                                        {bed.status}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Controls */}
                                            <div className="px-5 pb-4 pt-3 border-t border-gray-200/50">
                                                <select
                                                    defaultValue={bed.status}
                                                    onChange={(e) => e.target.value !== bed.status && handleStatusChange(bed.id, e.target.value)}
                                                    disabled={updatingBedId === bed.id || (userRole === 'cleaning' && bed.status === 'Available')}
                                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white hover:border-gray-400 disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500 transition"
                                                >
                                                    {userRole === 'cleaning' ? (
                                                        <>
                                                            <option value="Available">Mark as Clean</option>
                                                            <option value="Available" disabled>
                                                                (Cleaners can only mark as Available)
                                                            </option>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <option value="Available">Available</option>
                                                            <option value="Occupied">Occupied</option>
                                                            <option value="Needs Cleaning">Needs Cleaning</option>
                                                            <option value="Maintenance">Maintenance</option>
                                                        </>
                                                    )}
                                                </select>
                                                {updatingBedId === bed.id && (
                                                    <p className="text-xs text-gray-500 mt-2 text-center">Updating...</p>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}
