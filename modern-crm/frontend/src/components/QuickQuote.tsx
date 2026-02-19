"use client";

import { useState } from 'react';

export default function QuickQuote({ onEventCreated }: { onEventCreated: () => void }) {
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
            const response = await fetch('http://localhost:8000/api/v1/sales/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tipo_evento: formData.event_type,
                    fecha_evento: formData.event_date,
                    invitados: formData.guests,
                    precio_real: formData.price_real,
                    client: {
                        nombre: formData.client_name,
                        email: formData.client_email,
                        telefono: formData.client_phone
                    }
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
                className="bg-[#C0FF00] text-black font-black text-xs px-6 py-3 rounded-full hover:scale-105 transition-transform flex items-center gap-2 shadow-[0_0_20px_rgba(192,255,0,0.3)]"
            >
                <span>+</span> NUEVA COTIZACIÓN
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-zinc-950 border border-zinc-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                            <h2 className="text-[#C0FF00] font-black italic text-xl">NUEVA COTIZACIÓN MANUAL</h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-zinc-500 hover:text-white"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-zinc-500 text-[10px] uppercase font-bold">Nombre Cliente</label>
                                    <input
                                        required
                                        type="text"
                                        value={formData.client_name}
                                        onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                        className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:border-[#C0FF00] outline-none"
                                        placeholder="Ej. Juan Pérez"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-zinc-500 text-[10px] uppercase font-bold">Email</label>
                                    <input
                                        required
                                        type="email"
                                        value={formData.client_email}
                                        onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                                        className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:border-[#C0FF00] outline-none"
                                        placeholder="juan@ejemplo.com"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-zinc-500 text-[10px] uppercase font-bold">Tipo de Evento</label>
                                    <select
                                        value={formData.event_type}
                                        onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
                                        className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:border-[#C0FF00] outline-none text-white"
                                    >
                                        <option>Boda</option>
                                        <option>XV Años</option>
                                        <option>Graduación</option>
                                        <option>Empresarial</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-zinc-500 text-[10px] uppercase font-bold">Fecha</label>
                                    <input
                                        required
                                        type="date"
                                        value={formData.event_date}
                                        onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                                        className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:border-[#C0FF00] outline-none text-white"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-1">
                                    <label className="text-zinc-500 text-[10px] uppercase font-bold">Invitados</label>
                                    <input
                                        type="number"
                                        value={formData.guests}
                                        onChange={(e) => setFormData({ ...formData, guests: parseInt(e.target.value) })}
                                        className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:border-[#C0FF00] outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <label className="text-zinc-500 text-[10px] uppercase font-bold">Precio Pactado ($)</label>
                                    <input
                                        type="number"
                                        value={formData.price_real}
                                        onChange={(e) => setFormData({ ...formData, price_real: parseFloat(e.target.value) })}
                                        className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm focus:border-[#C0FF00] outline-none font-bold text-[#C0FF00]"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full mt-4 bg-white text-black font-black py-4 rounded-xl hover:bg-[#C0FF00] transition-colors shadow-lg"
                            >
                                CREAR Y REGISTRAR EN PIPELINE
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
