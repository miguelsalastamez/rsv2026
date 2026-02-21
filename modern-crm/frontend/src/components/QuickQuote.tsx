"use client";

import { useState } from 'react';

export default function QuickQuote({
    onEventCreated,
    affiliateId
}: {
    onEventCreated: () => void,
    affiliateId?: number
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState({
        client_name: '',
        client_email: '',
        client_phone: '',
        event_type: 'Boda',
        event_date: '',
        guests: 100,
        price_real: 0
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8000/api/v1/sales/leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tipo_evento: formData.event_type,
                    fecha_evento: formData.event_date ? new Date(formData.event_date).toISOString() : null,
                    invitados: formData.guests,
                    precio_lista: formData.price_real,
                    affiliate_id: affiliateId,
                    nombre: formData.client_name,
                    email: formData.client_email,
                    telefono: formData.client_phone,
                    source: "manual_quote"
                })
            });

            if (response.ok) {
                setIsOpen(false);
                onEventCreated();
                setFormData({
                    client_name: '',
                    client_email: '',
                    client_phone: '',
                    event_type: 'Boda',
                    event_date: '',
                    guests: 100,
                    price_real: 0
                });
            }
        } catch (error) {
            console.error("Error creating quote:", error);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="bg-primary text-black font-black text-[10px] px-6 py-2.5 rounded-full hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(191,245,73,0.3)] uppercase tracking-widest"
            >
                <span className="text-sm">+</span> Nueva Cotización
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-background-dark/80 backdrop-blur-xl z-[60] flex items-center justify-center p-4">
                    <div className="bg-card-dark border border-primary/10 w-full max-w-lg rounded-[2rem] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
                        <div className="p-8 border-b border-white/5 flex justify-between items-center bg-surface-dark/30">
                            <div className="flex flex-col gap-1">
                                <p className="text-[10px] text-primary/60 font-black tracking-widest uppercase">Lead Generation</p>
                                <h2 className="text-primary font-black italic text-2xl tracking-tighter uppercase">Nueva Cotización Manual</h2>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="size-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-zinc-500 hover:text-white transition-colors border border-white/5"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Nombre Cliente</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.client_name}
                                        onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                        className="bg-surface-dark border border-white/5 rounded-xl p-4 text-sm focus:border-primary outline-none transition-colors text-white placeholder:text-zinc-700"
                                        placeholder="Ej. Juan Pérez"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Email</label>
                                    <input
                                        required
                                        type="email"
                                        value={formData.client_email}
                                        onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                                        className="bg-surface-dark border border-white/5 rounded-xl p-4 text-sm focus:border-primary outline-none transition-colors text-white placeholder:text-zinc-700"
                                        placeholder="juan@ejemplo.com"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Tipo de Evento</label>
                                    <select
                                        value={formData.event_type}
                                        onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
                                        className="bg-surface-dark border border-white/5 rounded-xl p-4 text-sm focus:border-primary outline-none transition-colors text-white appearance-none cursor-pointer"
                                    >
                                        <option>Boda</option>
                                        <option>XV Años</option>
                                        <option>Graduación</option>
                                        <option>Empresarial</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Fecha</label>
                                    <input
                                        required
                                        type="date"
                                        value={formData.event_date}
                                        onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                                        className="bg-surface-dark border border-white/5 rounded-xl p-4 text-sm focus:border-primary outline-none transition-colors text-white [color-scheme:dark]"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Invitados</label>
                                    <input
                                        type="number"
                                        value={formData.guests}
                                        onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value) || 0 })}
                                        className="bg-surface-dark border border-white/5 rounded-xl p-4 text-sm focus:border-primary outline-none transition-colors text-white"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Precio Pactado ($)</label>
                                    <input
                                        type="number"
                                        value={formData.price_real}
                                        onChange={(e) => setFormData({ ...formData, price_real: parseFloat(e.target.value) || 0 })}
                                        className="bg-surface-dark border border-white/5 rounded-xl p-4 text-sm focus:border-primary outline-none transition-colors text-primary font-black"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full mt-4 bg-primary text-black font-black py-5 rounded-2xl hover:bg-white transition-all shadow-xl uppercase tracking-widest text-[12px] active:scale-[0.98]"
                            >
                                Crear y Registrar en Pipeline
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

