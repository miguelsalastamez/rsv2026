import React from 'react';

export function Card({ children, className = "" }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={`bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden ${className}`}>
            {children}
        </div>
    );
}

export function CardHeader({ children, className = "" }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={`p-6 border-b border-zinc-900 ${className}`}>
            {children}
        </div>
    );
}

export function CardTitle({ children, className = "" }: { children: React.ReactNode, className?: string }) {
    return (
        <h3 className={`text-zinc-500 font-black tracking-tighter text-sm uppercase ${className}`}>
            {children}
        </h3>
    );
}

export function CardContent({ children, className = "" }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={`p-6 ${className}`}>
            {children}
        </div>
    );
}
