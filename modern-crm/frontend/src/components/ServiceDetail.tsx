"use client";

import React, { useState, useEffect } from 'react';
import {
    ArrowLeft,
    Share2,
    Heart,
    MapPin,
    Star,
    Wifi,
    Wine,
    Waves,
    Shield,
    Minus,
    Plus,
    ChevronDown,
    CheckCircle2,
    Calendar as CalendarIcon,
    ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import PostEditor from '@/components/PostEditor';
interface ServiceDetailProps {
    storeSlug: string;
    serviceId: string;
}

interface ExtraConfig {
    id: string;
    type: 'simple_add' | 'quantity' | 'select' | 'radio' | 'box';
    name: string;
    description: string;
    price?: number;
    pricing_type?: 'per_booking' | 'per_person' | 'per_booking_per_day' | 'per_person_per_day';
    unit?: string;
    min?: number;
    max?: number;
    options?: { label: string; price: number }[];
}

export default function ServiceDetail({ storeSlug, serviceId }: ServiceDetailProps) {
    const [service, setService] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [storeOptions, setStoreOptions] = useState<any>(null); // For generic Store Data

    // Global Reservation State
    const [guests, setGuests] = useState(1);
    const [days, setDays] = useState(1);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [blockedDates, setBlockedDates] = useState<string[]>([]);

    // Dynamic Variation States (store selected options/quantities by ID)
    const [selections, setSelections] = useState<Record<string, any>>({});

    // Owner Edit Mode States
    const [isOwner, setIsOwner] = useState(true); // TODO: Replace with real auth check
    const [isEditorOpen, setIsEditorOpen] = useState(false);

    useEffect(() => {
        const fetchStoreData = async () => {
            try {
                // Fetch the store profile
                const res = await fetch(`http://localhost:8000/api/v1/public/stores/${storeSlug}`);
                if (res.ok) {
                    const data = await res.json();
                    setStoreOptions(data);

                    const foundService = data.services.find((s: any) => s.id === parseInt(serviceId));
                    if (foundService) {
                        setService(foundService);

                        // Fetch availability for this specific service
                        try {
                            const availRes = await fetch(`http://localhost:8000/api/v1/public/services/${foundService.id}/availability`);
                            if (availRes.ok) {
                                const availData = await availRes.json();
                                setBlockedDates(availData); // Assuming array of 'YYYY-MM-DD' strings
                            }
                        } catch (availErr) {
                            console.error('Failed to fetch availability', availErr);
                        }

                        // Initialize default selections based on config
                        const initialSelections: Record<string, any> = {};
                        foundService.extras_config?.forEach((extra: ExtraConfig) => {
                            if (extra.type === 'quantity') initialSelections[extra.id] = extra.min || 0;
                            if (extra.type === 'select') initialSelections[extra.id] = extra.options?.[0]?.label || '';
                            if (extra.type === 'radio') initialSelections[extra.id] = extra.options?.[0]?.label || '';
                            if (extra.type === 'box' || extra.type === 'simple_add') initialSelections[extra.id] = false;
                        });
                        setSelections(initialSelections);
                    }
                }
            } catch (error) {
                console.error("Error fetching service details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStoreData();
    }, [storeSlug, serviceId]);

    // Handle variation changes
    const handleSelectionChange = (id: string, value: any) => {
        setSelections(prev => ({ ...prev, [id]: value }));
    };

    // Advanced Pricing Engine
    const calculateTotal = () => {
        if (!service) return 0;
        let total = service.base_price || 0;

        service.extras_config?.forEach((extra: ExtraConfig) => {
            const selectedVal = selections[extra.id];
            let itemPrice = 0;
            let qtyMultiplier = 1;

            // 1. Determine base item price & base qty based on TYPE
            if (extra.type === 'quantity') {
                itemPrice = extra.price || 0;
                qtyMultiplier = Number(selectedVal) || 0;
            } else if (extra.type === 'select' || extra.type === 'radio') {
                const opt = extra.options?.find(o => o.label === selectedVal);
                itemPrice = opt?.price || 0;
            } else if (extra.type === 'box' || extra.type === 'simple_add') {
                if (selectedVal === true) itemPrice = extra.price || 0;
            }

            // 2. Apply Pricing Strategy Multipliers
            if (itemPrice > 0 || qtyMultiplier > 0) {
                let finalItemCost = itemPrice * qtyMultiplier;

                if (extra.pricing_type === 'per_person') {
                    finalItemCost *= guests;
                } else if (extra.pricing_type === 'per_booking_per_day') {
                    finalItemCost *= days;
                } else if (extra.pricing_type === 'per_person_per_day') {
                    finalItemCost *= (guests * days);
                }
                // 'per_booking' or missing pricing_type is just flat (no extra multiplier)

                total += finalItemCost;
            }
        });

        return total;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div>
            </div>
        );
    }

    if (!service) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-center">
                <h2 className="text-2xl font-bold text-white mb-2">Servicio no encontrado</h2>
                <Link href={`/m/${storeSlug}`} className="text-primary hover:underline">Volver a la tienda</Link>
            </div>
        )
    }

    const estimatedTotal = calculateTotal();

    return (
        <div className="bg-black font-display text-white min-h-screen">
            {/* Header / Nav */}
            <div className="sticky top-0 z-50 flex items-center justify-between p-4 bg-black/80 backdrop-blur-md border-b border-white/5">
                <Link href={`/m/${storeSlug}`} className="flex size-10 items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10">
                    <ArrowLeft className="size-5" />
                </Link>
                <div className="flex gap-2">
                    <button className="flex size-10 items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10">
                        <Share2 className="size-5" />
                    </button>
                    <button className="flex size-10 items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10 text-zinc-400 hover:text-white">
                        <Heart className="size-5" />
                    </button>
                </div>
            </div>

            {/* Owner Edit Banner */}
            {isOwner && (
                <div className="bg-primary/10 border-b border-primary/20 p-3 flex items-center justify-center gap-4 animate-in slide-in-from-top-2">
                    <span className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                        <Star className="size-4 fill-primary" /> Eres el dueño de esta publicación
                    </span>
                    <button
                        onClick={() => setIsEditorOpen(true)}
                        className="bg-primary text-black text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full hover:bg-primary/90 transition-all shadow-[0_0_10px_rgba(191,245,73,0.3)] flex items-center gap-1"
                    >
                        Modo Edición
                    </button>
                </div>
            )}

            {/* Split Screen Layout Container */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8 lg:gap-12 items-start relative pb-32 lg:pb-12">

                {/* LEFT COLUMN: Main Content (70%) */}
                <div className="w-full lg:flex-1 space-y-8">
                    {/* Hero Image */}
                    <div className="relative h-[40vh] sm:h-[50vh] w-full overflow-hidden rounded-3xl border border-white/10">
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent z-10"></div>
                        <div
                            className="h-full w-full bg-center bg-cover"
                            style={{ backgroundImage: `url("${storeOptions?.logo_url || 'https://images.unsplash.com/photo-1414235077428-33898dd1458c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80'}")` }}
                        ></div>

                        <div className="absolute bottom-6 left-6 right-6 z-20">
                            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white italic leading-tight">
                                {service.name} <CheckCircle2 className="inline-block text-primary size-6 mb-1 fill-primary/20" />
                            </h1>
                            <div className="flex gap-2 mt-4 text-[10px] font-bold uppercase tracking-widest">
                                <span className="inline-flex px-3 py-1 bg-white/10 border border-white/20 text-white rounded-full">
                                    {storeOptions?.name || storeSlug}
                                </span>
                                <span className="inline-flex px-3 py-1 bg-primary/20 border border-primary/30 text-primary rounded-full">
                                    Premium
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="bg-surface-dark border border-white/5 rounded-3xl p-6 sm:p-8">
                        <h2 className="text-lg font-black italic mb-4">Acerca de este espacio</h2>
                        <p className="text-sm text-white/70 leading-relaxed">
                            {service.description}
                        </p>
                    </div>

                    {/* Dynamic Variations Map */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-black italic">Configura tu Evento</h2>
                        {service.extras_config?.map((extra: ExtraConfig, idx: number) => {
                            const priceTag = () => {
                                if (extra.pricing_type === 'per_person') return '/pax';
                                if (extra.pricing_type === 'per_booking_per_day') return '/día';
                                if (extra.pricing_type === 'per_person_per_day') return '/pax/día';
                                if (extra.unit) return `/${extra.unit}`;
                                return '/reserva';
                            };

                            return (
                                <div key={extra.id} className="bg-surface-dark border border-white/5 rounded-3xl overflow-hidden shadow-sm">
                                    <div className="p-6">
                                        <h4 className="text-lg font-bold mb-1">{extra.name}</h4>
                                        <p className="text-white/50 text-xs mb-6">{extra.description}</p>

                                        {/* --- TYPE: BOX | SIMPLE_ADD --- */}
                                        {(extra.type === 'box' || extra.type === 'simple_add') && (
                                            <div className="flex items-center justify-between mt-4 p-4 rounded-xl border border-white/5 bg-black/30">
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-lg font-black italic">${extra.price?.toFixed(2)}</span>
                                                    <span className="text-[10px] text-primary font-bold">{priceTag()}</span>
                                                </div>
                                                <button
                                                    onClick={() => handleSelectionChange(extra.id, !selections[extra.id])}
                                                    className={cn(
                                                        "font-black tracking-widest uppercase text-[10px] py-2.5 px-6 rounded-xl transition-all",
                                                        selections[extra.id]
                                                            ? "bg-primary text-black shadow-[0_0_15px_rgba(191,245,73,0.3)] border border-primary"
                                                            : "bg-surface-dark text-white border border-white/20 hover:border-primary/50"
                                                    )}
                                                >
                                                    {selections[extra.id] ? 'Seleccionado' : 'Agregar'}
                                                </button>
                                            </div>
                                        )}

                                        {/* --- TYPE: QUANTITY --- */}
                                        {extra.type === 'quantity' && (
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-white/5 bg-black/30">
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-sm font-bold text-white/60">Precio:</span>
                                                    <span className="text-lg font-black italic ml-2">${extra.price?.toFixed(2)}</span>
                                                    <span className="text-[10px] text-primary">{priceTag()}</span>
                                                </div>
                                                <div className="flex items-center bg-surface-dark border border-white/10 rounded-xl overflow-hidden">
                                                    <button
                                                        onClick={() => handleSelectionChange(extra.id, Math.max(extra.min || 0, (selections[extra.id] || 0) - 1))}
                                                        className="px-4 py-3 hover:bg-white/5 transition-colors text-white/70 hover:text-white"
                                                    >
                                                        <Minus className="size-4" />
                                                    </button>
                                                    <input
                                                        type="number"
                                                        value={selections[extra.id] || 0}
                                                        onChange={(e) => handleSelectionChange(extra.id, parseInt(e.target.value) || 0)}
                                                        className="w-16 bg-transparent text-center font-bold text-lg outline-none"
                                                    />
                                                    <button
                                                        onClick={() => handleSelectionChange(extra.id, Math.min(extra.max || 9999, (selections[extra.id] || 0) + 1))}
                                                        className="px-4 py-3 hover:bg-white/5 transition-colors text-primary"
                                                    >
                                                        <Plus className="size-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* --- TYPE: SELECT --- */}
                                        {extra.type === 'select' && (
                                            <div className="relative">
                                                <select
                                                    value={selections[extra.id] || ''}
                                                    onChange={(e) => handleSelectionChange(extra.id, e.target.value)}
                                                    className="w-full appearance-none bg-black border border-white/10 text-sm font-bold rounded-xl px-5 py-4 outline-none focus:border-primary/50 transition-colors cursor-pointer"
                                                >
                                                    {extra.options?.map((opt, i) => (
                                                        <option key={i} value={opt.label}>{opt.label} (+${opt.price.toFixed(2)} {priceTag()})</option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 size-5 text-primary pointer-events-none" />
                                            </div>
                                        )}

                                        {/* --- TYPE: RADIO --- */}
                                        {extra.type === 'radio' && (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {extra.options?.map((opt, i) => {
                                                    const isSelected = selections[extra.id] === opt.label;
                                                    return (
                                                        <div
                                                            key={i}
                                                            onClick={() => handleSelectionChange(extra.id, opt.label)}
                                                            className={cn(
                                                                "flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all",
                                                                isSelected ? "border-primary bg-primary/5 shadow-[0_0_20px_rgba(191,245,73,0.05)]" : "border-white/10 bg-black hover:border-white/20"
                                                            )}
                                                        >
                                                            <div className="flex flex-col">
                                                                <span className={cn("text-sm font-bold", isSelected ? "text-primary" : "text-white")}>{opt.label}</span>
                                                                {opt.price > 0 ? (
                                                                    <span className="text-[10px] text-white/50 mt-1 uppercase font-bold tracking-widest">+${opt.price.toFixed(2)} {priceTag()}</span>
                                                                ) : (
                                                                    <span className="text-[10px] text-white/30 mt-1 uppercase font-bold tracking-widest">Incluido</span>
                                                                )}

                                                            </div>
                                                            <div className={cn(
                                                                "size-6 rounded-full border-2 flex items-center justify-center shrink-0 ml-4",
                                                                isSelected ? "border-primary" : "border-white/20"
                                                            )}>
                                                                {isSelected && <div className="size-3 bg-primary rounded-full shadow-[0_0_10px_rgba(191,245,73,1)]"></div>}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* RIGHT COLUMN: Sticky Booking Widget (30%) */}
                <div className="w-full lg:w-[400px] shrink-0 lg:pt-0 pb-20 lg:pb-0 h-fit self-start lg:sticky lg:top-8 z-10">
                    <div className="max-h-[calc(100vh-6rem)] overflow-y-auto no-scrollbar bg-surface-dark border border-white/10 rounded-3xl p-6 shadow-2xl relative">
                        {/* Decorative glow */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[50px] rounded-full pointer-events-none"></div>

                        <div className="mb-6 pb-6 border-b border-white/10">
                            <span className="text-xs font-bold text-white/50 uppercase tracking-widest block mb-2">Precio Base</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-black italic">${service.base_price?.toFixed(2)}</span>
                                <span className="text-xs text-white/50 font-medium">MXN</span>
                            </div>
                        </div>

                        {/* Date Picker Placeholder replaced with shadcn Calendar */}
                        <div className="space-y-2 mb-6">
                            <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest ml-1">Fecha del Evento</label>

                            <Popover>
                                <PopoverTrigger asChild>
                                    <div className={cn(
                                        "flex items-center gap-3 p-4 rounded-xl border transition-colors cursor-pointer group",
                                        selectedDate ? "border-primary bg-primary/5" : "border-white/10 bg-black hover:border-white/20"
                                    )}>
                                        <CalendarIcon className={cn("size-5 transition-transform group-hover:scale-110", selectedDate ? "text-primary" : "text-white/50")} />
                                        <span className={cn("text-sm font-bold", selectedDate ? "text-primary" : "text-white/80")}>
                                            {selectedDate ? format(selectedDate, "PPP", { locale: es }) : "Seleccionar Fecha..."}
                                        </span>
                                    </div>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 bg-surface-dark border-white/10 rounded-2xl shadow-2xl" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={selectedDate}
                                        onSelect={(date: Date | undefined) => setSelectedDate(date)}
                                        disabled={(date: Date) => {
                                            // Disable dates in the past
                                            if (date < new Date(new Date().setHours(0, 0, 0, 0))) return true;

                                            // Disable dates returned by the backend
                                            const formattedDate = format(date, 'yyyy-MM-dd');
                                            return blockedDates.includes(formattedDate);
                                        }}
                                        initialFocus
                                        className="text-white"
                                        classNames={{
                                            day_selected: "bg-primary text-black font-bold hover:bg-primary/90 hover:text-black focus:bg-primary focus:text-black",
                                            day_today: "bg-white/10 text-white",
                                            nav_button: "text-white hover:bg-white/10 hover:text-white",
                                            head_cell: "text-white/50 font-medium",
                                            caption_label: "font-bold tracking-wide",
                                        }}
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>

                        {/* Guests & Days Inputs */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest ml-1">Invitados</label>
                                <div className="flex items-center bg-black border border-white/10 rounded-xl overflow-hidden focus-within:border-primary/50 transition-colors">
                                    <button onClick={() => setGuests(Math.max(1, guests - 1))} className="p-3 text-white/50 hover:text-white hover:bg-white/5 transition-colors">
                                        <Minus className="size-4" />
                                    </button>
                                    <input
                                        type="number"
                                        value={guests}
                                        onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
                                        min="1"
                                        className="w-full bg-transparent text-center font-bold outline-none text-sm"
                                    />
                                    <button onClick={() => setGuests(guests + 1)} className="p-3 text-white/50 hover:text-primary hover:bg-white/5 transition-colors">
                                        <Plus className="size-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-white/50 uppercase tracking-widest ml-1">Días</label>
                                <div className="flex items-center bg-black border border-white/10 rounded-xl overflow-hidden focus-within:border-primary/50 transition-colors">
                                    <button onClick={() => setDays(Math.max(1, days - 1))} className="p-3 text-white/50 hover:text-white hover:bg-white/5 transition-colors">
                                        <Minus className="size-4" />
                                    </button>
                                    <input
                                        type="number"
                                        value={days}
                                        onChange={(e) => setDays(parseInt(e.target.value) || 1)}
                                        min="1"
                                        className="w-full bg-transparent text-center font-bold outline-none text-sm"
                                    />
                                    <button onClick={() => setDays(days + 1)} className="p-3 text-white/50 hover:text-primary hover:bg-white/5 transition-colors">
                                        <Plus className="size-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Total Estimado */}
                        <div className="bg-black/50 border border-primary/20 rounded-2xl p-5 mb-6">
                            <div className="flex justify-between items-end mb-1">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Total Estimado</span>
                            </div>
                            <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-black italic text-white">${estimatedTotal.toFixed(2)}</span>
                                <span className="text-xs text-white/50 font-medium tracking-wider">MXN</span>
                            </div>
                        </div>

                        <button className="w-full bg-primary text-black font-black tracking-widest py-4 rounded-xl text-sm uppercase hover:bg-primary/90 transition-all hover:shadow-[0_0_25px_rgba(191,245,73,0.3)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-none flex items-center justify-center gap-2">
                            <span>Solicitar Reserva</span>
                            <ArrowRight className="size-4" />
                        </button>

                        <div className="mt-4 flex items-center justify-center gap-2 text-[10px] text-white/40 uppercase font-bold tracking-widest">
                            <Shield className="size-3" /> No se hará ningún cargo aún
                        </div>
                    </div>
                </div>

            </div>

            {/* Mobile Sticky Booking Bar (Only visible on small screens to ensure checkout is accessible) */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 p-4 bg-background-dark/95 backdrop-blur-xl border-t border-white/10">
                <div className="flex items-center justify-between max-w-lg mx-auto gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-0.5">Total</span>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black italic text-primary">${estimatedTotal.toFixed(2)}</span>
                        </div>
                    </div>
                    <button className="flex-1 bg-primary text-black font-black tracking-widest py-3.5 rounded-xl text-xs uppercase hover:bg-primary/90 transition-all">
                        Reservar
                    </button>
                </div>
            </div>

            {/* Full Screen Post Editor Modal */}
            <Dialog open={isEditorOpen} onOpenChange={(open) => {
                setIsEditorOpen(open);
                if (!open) {
                    // Refresh data when closing the editor
                    // window.location.reload(); // Simple way, or re-fetch
                }
            }}>
                <DialogContent className="max-w-[95vw] w-full h-[95vh] p-0 bg-transparent border-none shadow-none overflow-hidden">
                    <div className="w-full h-full bg-background-dark rounded-3xl border border-white/10 overflow-hidden flex flex-col relative">
                        <button
                            onClick={() => setIsEditorOpen(false)}
                            className="absolute z-50 top-4 right-4 bg-black/50 hover:bg-white/10 text-white rounded-full p-2 backdrop-blur-md transition-all border border-white/10"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </button>
                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            <PostEditor serviceId={serviceId} />
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
