"use client";

import React from 'react';
import { AffiliatePortal } from '@/components/AffiliatePortal';
import { Target, TrendingUp, Handshake } from 'lucide-react';

export default function AffiliatesPage() {
    return (
        <div className="flex-1 flex flex-col pt-12">
            <section className="max-w-7xl mx-auto px-4 w-full mb-12">
                <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="flex items-center gap-3">
                        <div className="h-[2px] w-12 bg-primary"></div>
                        <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px]">Partnership Ecosystem</span>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                        <div className="flex flex-col gap-4">
                            <h1 className="text-5xl md:text-8xl font-black tracking-tighter italic text-white leading-[0.9] uppercase">
                                Affiliate <br /><span className="text-primary drop-shadow-[0_0_30px_rgba(191,245,73,0.3)]">Portal</span>
                            </h1>
                        </div>
                        <div className="flex gap-4 mb-4">
                            <div className="flex flex-col items-end">
                                <span className="text-zinc-600 text-[8px] font-black uppercase tracking-widest">Estado de Red</span>
                                <span className="text-primary text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                    <div className="size-1.5 bg-primary rounded-full animate-pulse" />
                                    Optimizado
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <main className="max-w-7xl mx-auto px-4 w-full mb-32">
                <AffiliatePortal />

                {/* Additional Partner Info Section */}
                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <PartnerMetric
                        icon={<Target className="text-primary" />}
                        title="Meta de Ventas"
                        description="Alcanza 10 contratos este mes para desbloquear un bono del 5% adicional."
                    />
                    <PartnerMetric
                        icon={<TrendingUp className="text-primary" />}
                        title="Crecimiento"
                        description="Has aumentado tus conversiones un +22% respecto al mes anterior."
                    />
                    <PartnerMetric
                        icon={<Handshake className="text-primary" />}
                        title="Soporte VIP"
                        description="Como aliado Pro, tienes acceso directo a nuestro equipo de conserjería IA."
                    />
                </div>
            </main>
        </div>
    );
}

function PartnerMetric({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="bg-surface-dark/20 border border-white/5 p-8 rounded-[2rem] flex flex-col gap-4 hover:bg-surface-dark/30 transition-all group">
            <div className="size-12 rounded-2xl bg-white/5 flex items-center justify-center p-3 border border-white/5 group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <div className="flex flex-col gap-1">
                <h4 className="text-white font-black italic uppercase tracking-tighter text-xl">{title}</h4>
                <p className="text-zinc-500 text-sm font-medium leading-relaxed">
                    {description}
                </p>
            </div>
        </div>
    );
}
