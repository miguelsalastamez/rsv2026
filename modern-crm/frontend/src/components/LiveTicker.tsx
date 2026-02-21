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
        <div className="hidden lg:flex items-center gap-4 bg-surface-dark/50 border border-primary/10 rounded-full py-1.5 px-4 backdrop-blur-md">
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></div>
                <span className="text-[9px] font-black text-red-500 tracking-wider uppercase whitespace-nowrap">LIVE</span>
            </div>
            <div className="h-3 w-[1px] bg-primary/20"></div>
            <div className="relative h-4 overflow-hidden min-w-[250px]">
                <div
                    key={index}
                    className="absolute inset-0 text-zinc-400 text-[11px] font-medium tracking-tight animate-in slide-in-from-bottom-full duration-500 flex items-center gap-2"
                >
                    <span className="text-primary font-bold">»</span> {DUMMY_SALES[index]}
                </div>
            </div>
        </div>
    );
}

