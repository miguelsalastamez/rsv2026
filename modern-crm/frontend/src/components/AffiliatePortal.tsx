"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import {
    Wallet,
    History,
    ArrowUpRight,
    CheckCircle2,
    Clock,
    AlertCircle,
    TrendingUp,
    Users
} from 'lucide-react';

interface Commission {
    id: number;
    amount: number;
    status: string;
    created_at: string;
    is_weekend: boolean;
    is_after_meta: boolean;
}

export const AffiliatePortal = () => {
    const [commissions, setCommissions] = useState<Commission[]>([]);
    const [stats, setStats] = useState({
        balance: 0,
        totalEarned: 0,
        pendingPayouts: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [commRes, statsRes] = await Promise.all([
                    fetch('http://localhost:8000/api/v1/affiliates/me/commissions'),
                    fetch('http://localhost:8000/api/v1/affiliates/stats') // Simplified for now
                ]);

                const commData = await commRes.json();
                setCommissions(commData);

                const earned = commData.reduce((acc: number, curr: Commission) => acc + curr.amount, 0);
                setStats({
                    balance: earned, // Simplified: actual balance would subtract payouts
                    totalEarned: earned,
                    pendingPayouts: 0
                });
            } catch (error) {
                console.error("Error fetching affiliate data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="flex flex-col gap-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Header & Balance Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-card-dark border border-white/5 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden group hover:border-primary/20 transition-all">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Wallet className="w-32 h-32 text-primary" />
                    </div>
                    <div className="flex flex-col gap-6 relative z-10">
                        <div className="text-zinc-500 text-[10px] font-black uppercase tracking-widest opacity-60">Saldo Disponible</div>
                        <div className="text-4xl font-black text-white italic tracking-tighter group-hover:text-primary transition-colors">
                            ${stats.balance.toLocaleString()}
                            <span className="text-primary text-xs ml-2 font-black not-italic opacity-60">MXN</span>
                        </div>
                        <button className="mt-4 w-full py-4 bg-primary hover:bg-white text-black font-black rounded-2xl transition-all flex items-center justify-center gap-2 group/btn uppercase tracking-widest text-[11px] shadow-[0_0_20px_rgba(191,245,73,0.2)]">
                            Solicitar Retiro
                            <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                        </button>
                    </div>
                </div>

                <div className="bg-card-dark border border-white/5 p-8 rounded-[2rem] shadow-xl relative overflow-hidden group hover:border-primary/20 transition-all flex flex-col justify-between">
                    <div className="flex flex-col gap-1">
                        <div className="text-zinc-500 text-[10px] font-black uppercase tracking-widest opacity-60">Ganancias Totales</div>
                        <div className="text-3xl font-black text-white italic tracking-tighter group-hover:text-primary transition-colors mt-2">
                            ${stats.totalEarned.toLocaleString()}
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-widest mt-6 bg-primary/5 px-3 py-1.5 rounded-full w-fit border border-primary/10">
                        <TrendingUp className="w-3 h-3" />
                        <span>+12% este mes</span>
                    </div>
                </div>

                <div className="bg-card-dark border border-white/5 p-8 rounded-[2rem] shadow-xl relative overflow-hidden group hover:border-primary/20 transition-all flex flex-col justify-between">
                    <div className="flex flex-col gap-1">
                        <div className="text-zinc-500 text-[10px] font-black uppercase tracking-widest opacity-60">Atribuciones Activas</div>
                        <div className="text-3xl font-black text-white italic tracking-tighter group-hover:text-primary transition-colors mt-2">
                            42
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-6 bg-white/5 px-3 py-1.5 rounded-full w-fit border border-white/5">
                        <Users className="w-3 h-3" />
                        <span>Clientes de por vida</span>
                    </div>
                </div>
            </div>

            {/* History Table */}
            <div className="bg-card-dark border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
                <div className="p-8 border-b border-white/5 flex items-center justify-between bg-surface-dark/30">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
                            <History className="text-primary w-5 h-5" />
                        </div>
                        <div className="flex flex-col gap-1">
                            <p className="text-[10px] text-primary/60 font-black tracking-widest uppercase">Transacciones</p>
                            <h3 className="text-white font-black italic text-xl tracking-tighter uppercase">Historial de Comisiones</h3>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-zinc-600 text-[10px] font-black uppercase tracking-widest bg-black/20">
                                <th className="px-8 py-5 border-b border-white/5">Fecha</th>
                                <th className="px-8 py-5 border-b border-white/5">Concepto</th>
                                <th className="px-8 py-5 border-b border-white/5 text-center">Monto</th>
                                <th className="px-8 py-5 border-b border-white/5 text-center">Estado</th>
                                <th className="px-8 py-5 border-b border-white/5 text-right">Bonos</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {commissions.length > 0 ? commissions.map((comm) => (
                                <tr key={comm.id} className="hover:bg-primary/5 transition-all group">
                                    <td className="px-8 py-6 text-zinc-500 text-[11px] font-black tabular-nums">
                                        {new Date(comm.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="text-white text-[13px] font-black tracking-tight mb-1 group-hover:text-primary transition-colors">Venta ID #{comm.id}</div>
                                        <div className="text-zinc-600 text-[10px] font-black uppercase tracking-widest italic opacity-60">Atribución de por vida</div>
                                    </td>
                                    <td className="px-8 py-6 text-white font-black text-sm text-center tabular-nums">
                                        ${comm.amount.toLocaleString()}
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex justify-center">
                                            {comm.status === 'earned' ? (
                                                <span className="flex items-center gap-1.5 text-primary text-[9px] font-black uppercase tracking-widest bg-primary/10 px-3 py-1.5 rounded-full border border-primary/20 shadow-[0_0_15px_rgba(191,245,73,0.1)]">
                                                    <CheckCircle2 className="w-3 h-3" /> Acreditada
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1.5 text-amber-500 text-[9px] font-black uppercase tracking-widest bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                                                    <Clock className="w-3 h-3" /> Pendiente
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex justify-end gap-2">
                                            {comm.is_weekend && (
                                                <span className="text-[8px] font-black uppercase tracking-widest bg-surface-dark text-zinc-400 px-2 py-1 rounded border border-white/5">Vier/Sáb</span>
                                            )}
                                            {comm.is_after_meta && (
                                                <span className="text-[8px] font-black uppercase tracking-widest bg-primary/20 text-primary px-2 py-1 rounded border border-primary/30">+Meta</span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="px-8 py-32 text-center text-zinc-700 font-black uppercase tracking-[0.2em] text-xs">
                                        No transactions detected
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
