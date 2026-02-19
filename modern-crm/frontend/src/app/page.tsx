import AIConcierge from "@/components/AIConcierge";
import SalesKanban from "@/components/SalesKanban";
import QuickQuote from "@/components/QuickQuote";
import LiveTicker from "@/components/LiveTicker";
import { useState } from "react";

export default function Home() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => setRefreshKey(prev => prev + 1);

  return (
    <div className="flex min-h-screen items-center justify-center bg-black font-sans text-white p-4">
      <div className="flex flex-col items-center gap-12 w-full max-w-4xl">
        <header className="flex flex-col items-center gap-4 text-center">
          <main className="max-w-7xl mx-auto px-4 py-12 flex flex-col gap-16 relative z-10">
            <LiveTicker />

            <div className="flex flex-col md:flex-row justify-between items-end gap-6">
              <div className="flex flex-col gap-2">
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter italic text-white leading-none">
                  RESERVAS.<span className="text-[#C0FF00]">EVENTS</span>
                </h1>
                <p className="text-zinc-500 font-bold tracking-widest uppercase text-sm">Next-Gen Booking Engine & AI CRM</p>
              </div>
              <QuickQuote onEventCreated={handleRefresh} />
            </div>
            <p className="text-zinc-500 max-w-lg">
              La plataforma inteligente que transforma la planeación de eventos mediante IA y automatización de alto nivel.
            </p>
          </main>
        </header>

        <AIConcierge />

        <div className="w-full flex flex-col gap-6">
          <h2 className="text-2xl font-black italic text-[#C0FF00] flex items-center gap-4">
            SALES PIPELINE
            <div className="h-[2px] flex-1 bg-zinc-800"></div>
          </h2>
          <SalesKanban key={refreshKey} />
        </div>

        <footer className="text-zinc-700 text-xs gap-4 flex flex-col items-center">
          <p>© 2026 TERCER OCTANTE | DESARROLLADO PARA EL FUTURO</p>
          <div className="flex gap-4 opacity-50">
            <span>SALES ENGINE</span>
            <span>•</span>
            <span>AI CORE</span>
            <span>•</span>
            <span>FINANCE PRO</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
