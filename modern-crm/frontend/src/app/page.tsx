"use client";

import AIConcierge from "@/components/AIConcierge";
import SalesKanban from "@/components/SalesKanban";
import QuickQuote from "@/components/QuickQuote";
import LiveTicker from "@/components/LiveTicker";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { useState } from "react";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [view, setView] = useState<"pipeline" | "analytics">("pipeline");

  const handleRefresh = () => setRefreshKey(prev => prev + 1);

  return (
    <div className="flex flex-col bg-background-dark font-sans text-white">
      {/* Sub-Header Actions */}
      <div className="border-b border-white/5 bg-surface-dark/20 py-4 px-4 sticky top-16 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <LiveTicker />
          </div>
          <QuickQuote onEventCreated={handleRefresh} />
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-16 w-full flex flex-col gap-24 font-sans">
        {/* Hero Section */}
        <section className="flex flex-col gap-6 animate-in fade-in slide-in-from-left-8 duration-1000">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="h-[2px] w-12 bg-primary"></div>
              <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px]">Neural Ecosystem</span>
            </div>
            <h2 className="text-5xl md:text-8xl font-black tracking-tighter italic text-white leading-[0.9] uppercase">
              Sales <span className="text-primary drop-shadow-[0_0_30px_rgba(191,245,73,0.3)]">Intelligence</span>
            </h2>
            <p className="text-zinc-500 max-w-2xl font-medium text-lg leading-relaxed mt-4">
              Gestión avanzada de eventos y leads impulsada por IA. Visualiza su Pipeline, analiza métricas y optimiza la conversión en tiempo real.
            </p>
          </div>
        </section>

        <AIConcierge />

        {/* View Switcher Dashboard Section */}
        <div className="w-full flex flex-col gap-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-zinc-900 pb-6 gap-4">
            <div className="flex flex-col gap-1">
              <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Active Module</p>
              <h2 className="text-3xl font-black italic text-primary flex items-center gap-4 tracking-tighter uppercase">
                {view === "pipeline" ? "SALES PIPELINE" : "BUSINESS INTELLIGENCE"}
              </h2>
            </div>

            <div className="flex gap-2 p-1.5 bg-surface-dark rounded-2xl border border-white/5">
              <button
                onClick={() => setView("pipeline")}
                className={`px-6 py-2.5 text-[10px] font-black tracking-widest rounded-xl transition-all ${view === 'pipeline' ? 'bg-primary text-black shadow-[0_0_20px_rgba(191,245,73,0.3)]' : 'text-zinc-500 hover:text-white'}`}
              >
                PIPELINE
              </button>
              <button
                onClick={() => setView("analytics")}
                className={`px-6 py-2.5 text-[10px] font-black tracking-widest rounded-xl transition-all ${view === 'analytics' ? 'bg-primary text-black shadow-[0_0_20px_rgba(191,245,73,0.3)]' : 'text-zinc-500 hover:text-white'}`}
              >
                ANALYTICS
              </button>
            </div>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {view === "pipeline" ? (
              <SalesKanban key={refreshKey} />
            ) : (
              <AnalyticsDashboard />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-white/5 bg-background-dark/50 py-12 px-4 mt-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-zinc-600 text-[10px] font-bold tracking-widest uppercase">
          <div className="flex flex-col gap-1 items-center md:items-start">
            <p>© 2026 TERCER OCTANTE | RESERVAS.EVENTS</p>
            <p className="text-[8px] opacity-50">Enterprise Edition v4.0.2</p>
          </div>
          <div className="flex gap-8">
            <span className="hover:text-primary transition-colors cursor-pointer">SALES ENGINE</span>
            <span className="hover:text-primary transition-colors cursor-pointer">AI CORE</span>
            <span className="hover:text-primary transition-colors cursor-pointer">FINANCE PRO</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
