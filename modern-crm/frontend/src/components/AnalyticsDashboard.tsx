"use client";

import { useState, useEffect } from "react";
import {
    TrendingUp,
    Users,
    DollarSign,
    FileCheck,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react";

interface AnalyticsData {
    summary: {
        total_leads: number;
        total_revenue: number;
        active_contracts: number;
        conversion_rate: number;
        avg_event_value: number;
    };
    funnel: Array<{ stage: string; count: number; value: number }>;
    top_affiliates: Array<{ name: string; leads_generated: number; total_sales: number; commission_earned: number }>;
}

export default function AnalyticsDashboard() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:8000/api/v1/analytics/summary")
            .then(res => res.json())
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="animate-pulse text-primary font-black tracking-widest text-xs uppercase">Analizando métricas de rendimiento...</div>;
    if (!data) return <div className="text-red-500 font-bold">Error al sincronizar con el motor de inteligencia.</div>;

    return (
        <div className="flex flex-col gap-12 w-full animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPIItem
                    title="Revenue Proyectado"
                    value={`$${data.summary.total_revenue.toLocaleString()}`}
                    icon={<DollarSign className="text-primary" />}
                    trend="+12.5%"
                    isUp={true}
                />
                <KPIItem
                    title="Leads Activos"
                    value={data.summary.total_leads.toLocaleString()}
                    icon={<Users className="text-primary" />}
                    trend="+5.2%"
                    isUp={true}
                />
                <KPIItem
                    title="Conversion Rate"
                    value={`${data.summary.conversion_rate}%`}
                    icon={<TrendingUp className="text-primary" />}
                    trend="-1.2%"
                    isUp={false}
                />
                <KPIItem
                    title="Contratos Cerrados"
                    value={data.summary.active_contracts.toString()}
                    icon={<FileCheck className="text-primary" />}
                    trend="+3"
                    isUp={true}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Sales Funnel */}
                <div className="bg-card-dark border border-white/5 p-8 rounded-[2rem] flex flex-col gap-8 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <BarChart3 className="w-32 h-32 text-primary" />
                    </div>
                    <h3 className="text-primary font-black tracking-widest text-[10px] uppercase flex items-center gap-3">
                        <div className="p-1.5 bg-primary/10 rounded-lg">
                            <BarChart3 size={14} />
                        </div>
                        Sales Funnel Metrics
                    </h3>
                    <div className="flex flex-col gap-6">
                        {data.funnel.map((item, i) => (
                            <div key={item.stage} className="flex flex-col gap-2">
                                <div className="flex justify-between text-[11px] font-black px-1 uppercase tracking-wider">
                                    <span className="text-white italic">{item.stage}</span>
                                    <span className="text-zinc-500">{item.count} leads</span>
                                </div>
                                <div className="h-2.5 bg-surface-dark border border-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-primary shadow-[0_0_15px_rgba(191,245,73,0.5)] transition-all duration-1000 ease-out"
                                        style={{ width: `${(item.count / data.summary.total_leads) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top Affiliates */}
                <div className="bg-card-dark border border-white/5 p-8 rounded-[2rem] flex flex-col gap-8 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Users className="w-32 h-32 text-primary" />
                    </div>
                    <h3 className="text-primary font-black tracking-widest text-[10px] uppercase flex items-center gap-3">
                        <div className="p-1.5 bg-primary/10 rounded-lg">
                            <Users size={14} />
                        </div>
                        Top Performance Affiliates
                    </h3>
                    <div className="flex flex-col gap-4">
                        {data.top_affiliates.map((aff, i) => (
                            <div key={aff.name} className="flex items-center justify-between p-4 bg-surface-dark/50 rounded-2xl border border-white/5 hover:border-primary/20 transition-all group/item">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-surface-dark border border-white/5 flex items-center justify-center text-[10px] font-black text-primary group-hover/item:border-primary/30 group-hover/item:bg-primary group-hover/item:text-black transition-all">
                                        0{i + 1}
                                    </div>
                                    <span className="font-bold text-sm tracking-tight">{aff.name}</span>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-black text-white">${aff.total_sales.toLocaleString()}</div>
                                    <div className="text-[9px] text-zinc-500 font-black uppercase tracking-widest">{aff.leads_generated} LEADS</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function KPIItem({ title, value, icon, trend, isUp }: any) {
    return (
        <div className="bg-card-dark border border-white/5 p-8 rounded-[2rem] flex flex-col gap-6 hover:border-primary/20 transition-all group shadow-xl relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-all"></div>
            <div className="flex justify-between items-start">
                <div className="p-3 bg-surface-dark rounded-2xl border border-white/5 group-hover:bg-primary/10 group-hover:border-primary/20 transition-all">
                    {icon}
                </div>
                <div className={`flex items-center gap-1.5 text-[10px] font-black px-2 py-1 rounded-full border ${isUp ? 'text-green-500 bg-green-500/10 border-green-500/20' : 'text-red-500 bg-red-500/10 border-red-500/20'}`}>
                    {isUp ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                    {trend}
                </div>
            </div>
            <div>
                <div className="text-zinc-500 font-black tracking-widest text-[9px] uppercase mb-1 opacity-60">{title}</div>
                <div className="text-3xl font-black italic tracking-tighter text-white group-hover:text-primary transition-colors">{value}</div>
            </div>
        </div>
    );
}
