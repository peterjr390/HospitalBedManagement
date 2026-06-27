import { Link, useLocation } from 'react-router-dom';
import { LogOut, Bed, ClipboardList, User, Home, BarChart3, Users, Building2, TrendingUp } from 'lucide-react';

export default function Sidebar() {
    const location = useLocation();
    const role = localStorage.getItem('role')?.toLowerCase() || '';

    const allNavItems: Record<string, Array<{ path: string; label: string; icon: any }>> = {
        nurse: [
            { path: '/nurse-dashboard', label: 'Dashboard', icon: Home },
            { path: '/nurse-profile', label: 'Profile', icon: User },
            { path: '/beds', label: 'Beds', icon: Bed },
            { path: '/admissions', label: 'Admissions', icon: ClipboardList },
        ],
        doctor: [
            { path: '/doctor-dashboard', label: 'Dashboard', icon: Home },
            { path: '/doctor-profile', label: 'Profile', icon: User },
            { path: '/admissions', label: 'Admissions', icon: ClipboardList },
        ],
        patient: [
            { path: '/patient-dashboard', label: 'My Requests', icon: Home },
            { path: '/profile', label: 'Profile', icon: User },
        ],
        cleaning: [
            { path: '/cleaner-dashboard', label: 'Dashboard', icon: Home },
            { path: '/cleaner-profile', label: 'Profile', icon: User },
        ],
        'hospital administrator': [
            { path: '/admin-dashboard', label: 'Dashboard', icon: BarChart3 },
            { path: '/admin-profile', label: 'Profile', icon: User },
            { path: '/analytics', label: 'Analytics', icon: TrendingUp },
            { path: '/wards', label: 'Wards', icon: Building2 },
            { path: '/beds', label: 'Beds', icon: Bed },
            { path: '/admissions', label: 'Admissions', icon: ClipboardList },
            { path: '/users', label: 'Users', icon: Users },
        ],
    };

    const navItems = allNavItems[role] || allNavItems.patient;

    const isActive = (path: string) => location.pathname === path;

    return (
        <aside className="w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 h-screen fixed top-0 left-0 flex flex-col shadow-2xl">
            {/* Logo / Branding */}
            <div className="p-6 border-b border-slate-700/50">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg">
                        <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white tracking-tight">BedSys</h2>
                        <p className="text-xs text-slate-400">Hospital Management</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-8 space-y-2">
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center px-4 py-3.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                            isActive(item.path)
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                                : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                        }`}
                    >
                        <item.icon className={`w-5 h-5 mr-3 transition-transform ${isActive(item.path) ? 'scale-110' : 'group-hover:scale-105'}`} />
                        {item.label}
                    </Link>
                ))}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-slate-700/50 mt-auto space-y-3">
                <button
                    onClick={() => {
                        localStorage.clear();
                        window.location.href = '/login';
                    }}
                    className="flex items-center w-full px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    Logout
                </button>
            </div>
        </aside>
    );
}
