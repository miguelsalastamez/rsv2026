"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    ShoppingBag,
    Users2,
    Zap,
    Menu,
    X
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const navItems = [
    { name: 'CRM', href: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { name: 'MARKETPLACE', href: '/marketplace', icon: ShoppingBag, label: 'Explorar' },
    { name: 'AFILIADOS', href: '/affiliates', icon: Users2, label: 'Portal' },
];

export default function Navigation() {
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <nav className="sticky top-0 z-[100] w-full border-b border-white/5 bg-background-dark/80 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group transition-all">
                        <div className="size-8 bg-primary rounded-lg flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform">
                            <Zap className="size-5 text-black fill-black" />
                        </div>
                        <div className="flex flex-col gap-0 leading-none">
                            <span className="text-lg font-black tracking-tighter italic text-white uppercase">
                                Reservas.<span className="text-primary">Events</span>
                            </span>
                            <span className="text-[8px] font-black tracking-[0.2em] text-zinc-500 uppercase">Neural Intelligence</span>
                        </div>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-1 bg-surface-dark/50 p-1 rounded-2xl border border-white/5">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={cn(
                                        "flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase transition-all relative overflow-hidden group",
                                        isActive
                                            ? "text-black"
                                            : "text-zinc-500 hover:text-white"
                                    )}
                                >
                                    {isActive && (
                                        <div className="absolute inset-0 bg-primary shadow-[0_0_20px_rgba(191,245,73,0.3)] animate-in fade-in zoom-in duration-300" />
                                    )}
                                    <div className="relative z-10 flex items-center gap-2">
                                        <item.icon className={cn("size-3.5", isActive ? "text-black" : "text-zinc-500 group-hover:text-primary")} />
                                        {item.name}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Right Actions (Mock/Static for UI) */}
                    <div className="hidden md:flex items-center gap-4">
                        <div className="h-4 w-[1px] bg-white/10 mx-2" />
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-zinc-800 border border-white/10 overflow-hidden">
                                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="text-[10px] font-black text-white italic uppercase">Admin User</span>
                                <span className="text-[8px] font-bold text-primary uppercase">Pro Account</span>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden size-10 flex items-center justify-center rounded-xl bg-surface-dark border border-white/5 text-zinc-400"
                    >
                        {isMobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Content */}
            {isMobileMenuOpen && (
                <div className="md:hidden border-t border-white/5 bg-background-dark p-4 flex flex-col gap-2 animate-in slide-in-from-top-4 duration-300">
                    {navItems.map((item) => (
                        <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={cn(
                                "flex items-center gap-3 px-4 py-4 rounded-xl text-xs font-black tracking-widest uppercase border transition-all",
                                pathname === item.href
                                    ? "bg-primary/10 border-primary/20 text-primary"
                                    : "bg-surface-dark border-white/5 text-zinc-500"
                            )}
                        >
                            <item.icon className="size-4" />
                            {item.name}
                        </Link>
                    ))}
                </div>
            )}
        </nav>
    );
}
