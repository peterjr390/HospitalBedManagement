import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    children: React.ReactNode;
}

const variantStyles = {
    primary: 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 disabled:bg-gray-100',
    danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-400',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-emerald-400',
    outline: 'bg-white border border-gray-300 text-gray-900 hover:bg-gray-50 disabled:bg-gray-100 disabled:border-gray-200',
};

const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs font-medium rounded',
    md: 'px-4 py-2.5 text-sm font-semibold rounded-lg',
    lg: 'px-6 py-3 text-base font-semibold rounded-lg',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    disabled = false,
    children,
    className = '',
    ...props
}: ButtonProps) {
    return (
        <button
            {...props}
            disabled={isLoading || disabled}
            className={`${variantStyles[variant]} ${sizeStyles[size]} disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md ${className}`}
        >
            {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Loading...
                </span>
            ) : (
                children
            )}
        </button>
    );
}
