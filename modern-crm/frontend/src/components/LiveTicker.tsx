"use client";

import { useState, useEffect } from 'react';

const DUMMY_SALES = [
    "Boda Real en Salón Kristal - $150,000 MXN",
    "Nuevo Lead: XV Años Lucía - Contactado por AI",
    "Contrato Firmado: Graduación ITAM - Folio CTR-082",
    "Pago Recibido: Boda Familia Sánchez - $30,000 MXN (Anticipo)",
    "Nuevo Lead: Evento Corporativo Google - Prospectado",
    "Salón Terraza Neon: Reservado para 15 de Mayo"
];

export default function LiveTicker() {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % DUMMY_SALES.length);
        }, 4000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="w-full bg-zinc-900/50 border-y border-zinc-800/50 backdrop-blur-sm overflow-hidden py-2 px-4 flex items-center gap-4">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></div>
                <span className="text-[10px] font-black text-red-500 tracking-tighter uppercase whitespace-nowrap">LIVE FEED</span>
            </div>
            <div className="h-4 w-[1px] bg-zinc-700"></div>
            <div className="flex-1 relative h-5 overflow-hidden">
                <div
                    key={index}
                    className="absolute inset-0 text-zinc-400 text-xs font-medium tracking-tight animate-in slide-in-from-bottom-full duration-500 flex items-center gap-2"
                >
                    <span className="text-[#C0FF00] font-bold">»</span> {DUMMY_SALES[index]}
                </div>
            </div>
            <div className="flex gap-2">
                <div className="w-1 h-1 rounded-full bg-zinc-700"></div>
                <div className="w-1 h-1 rounded-full bg-zinc-700"></div>
                <div className="w-1 h-1 rounded-full bg-zinc-700"></div>
            </div>
        </div>
    );
}
