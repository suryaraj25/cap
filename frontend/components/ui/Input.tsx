import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    icon,
    className = '',
    ...props
}) => {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">
                    {label}
                </label>
            )}
            <div className="relative">
                {icon && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        {icon}
                    </div>
                )}
                <input
                    className={`w-full ${icon ? 'pl-10' : 'pl-4'} pr-4 py-3 rounded-xl border ${error ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-slate-50'
                        } text-slate-900 focus:bg-white focus:ring-2 ${error ? 'focus:ring-red-500' : 'focus:ring-violet-500'
                        } focus:border-transparent outline-none transition-all ${className}`}
                    {...props}
                />
            </div>
            {error && (
                <p className="text-xs text-red-600 mt-1 ml-1">{error}</p>
            )}
        </div>
    );
};
