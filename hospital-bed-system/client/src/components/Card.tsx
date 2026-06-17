import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    padding?: 'sm' | 'md' | 'lg';
    shadow?: 'sm' | 'md' | 'lg' | 'none';
}

const paddingMap = {
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-7',
};

const shadowMap = {
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    none: 'shadow-none',
};

export default function Card({
    children,
    className = '',
    padding = 'md',
    shadow = 'md',
}: CardProps) {
    return (
        <div className={`bg-white rounded-lg border border-gray-200/60 ${paddingMap[padding]} ${shadowMap[shadow]} ${className}`}>
            {children}
        </div>
    );
}
