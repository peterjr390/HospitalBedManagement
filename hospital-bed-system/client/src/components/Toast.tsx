import { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
    onClose: (id: string) => void;
}

const toastStyles = {
    success: {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        text: 'text-emerald-800',
        icon: '✓',
        iconBg: 'bg-emerald-100 text-emerald-600',
    },
    error: {
        bg: 'bg-red-50',
        border: 'border-red-200',
        text: 'text-red-800',
        icon: '✕',
        iconBg: 'bg-red-100 text-red-600',
    },
    warning: {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-800',
        icon: '!',
        iconBg: 'bg-amber-100 text-amber-600',
    },
    info: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        text: 'text-blue-800',
        icon: 'ℹ',
        iconBg: 'bg-blue-100 text-blue-600',
    },
};

export default function Toast({ id, message, type, duration = 5000, onClose }: ToastProps) {
    const styles = toastStyles[type];

    useEffect(() => {
        const timer = setTimeout(() => onClose(id), duration);
        return () => clearTimeout(timer);
    }, [id, duration, onClose]);

    return (
        <div className={`flex items-start gap-3 ${styles.bg} border ${styles.border} rounded-lg p-4 shadow-lg animate-slide-in`}>
            <div className={`w-6 h-6 rounded-full ${styles.iconBg} flex items-center justify-center flex-shrink-0 text-sm font-bold`}>
                {styles.icon}
            </div>
            <div className="flex-1">
                <p className={`text-sm font-medium ${styles.text}`}>{message}</p>
            </div>
            <button
                onClick={() => onClose(id)}
                className={`flex-shrink-0 ml-2 text-lg leading-none opacity-70 hover:opacity-100 transition ${styles.text}`}
            >
                ×
            </button>
        </div>
    );
}

export function ToastContainer({
    toasts,
    onClose,
}: {
    toasts: Array<{ id: string; message: string; type: ToastType }>;
    onClose: (id: string) => void;
}) {
    return (
        <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm">
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} onClose={onClose} />
            ))}
        </div>
    );
}
