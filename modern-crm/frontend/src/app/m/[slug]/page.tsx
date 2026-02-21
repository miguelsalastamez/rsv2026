"use client";

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import QuickQuote from '@/components/QuickQuote';
import { Card, CardContent } from '@/components/ui/Card';
import {
    Star,
    MapPin,
    Users,
    Calendar,
    ShieldCheck,
    ArrowRight,
    Info
} from 'lucide-react';

interface Service {
    id: number;
    name: string;
    description: string;
    base_price: number;
}

interface Store {
    id: number;
    name: string;
    slug: string;
    logo_url?: string;
    services: Service[];
}

export default function StoreFront({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const searchParams = useSearchParams();
    const affiliateId = searchParams.get('affiliate');
    const [store, setStore] = useState<Store | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStore = async () => {
            try {
                const res = await fetch(`http://localhost:8000/api/v1/public/stores/${slug}`);
                if (res.ok) {
                    const data = await res.json();
                    setStore(data);
                }
            } catch (error) {
                console.error("Error fetching store:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStore();
    }, [slug]);

    if (loading) return (
        <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-lime-400"></div>
        </div>
    );

    if (!store) return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-6">
            <h1 className="text-4xl font-black italic mb-4">404 <span className="text-lime-400">NOT FOUND</span></h1>
            <p className="text-zinc-500">Esta tienda no parece existir en nuestro marketplace.</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-black text-white selection:bg-lime-400 selection:text-black">
            {/* Hero Section */}
            <section className="relative h-[60vh] flex items-end p-8 border-b border-zinc-900 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent z-10" />
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=2098&auto=format&fit=crop')] bg-cover bg-center opacity-40 scale-110 hover:scale-100 transition-transform duration-1000" />

                <div className="relative z-20 max-w-7xl mx-auto w-full flex flex-col md:flex-row justify-between items-end gap-8">
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-4">
                            {store.logo_url ? (
                                <img src={store.logo_url} alt={store.name} className="w-16 h-16 rounded-2xl bg-white p-2" />
                            ) : (
                                <div className="w-16 h-16 rounded-2xl bg-lime-400 flex items-center justify-center text-black font-black text-2xl italic">
                                    {store.name[0]}
                                </div>
                            )}
                            <div>
                                <div className="flex items-center gap-2 text-lime-400 text-xs font-black tracking-widest uppercase mb-1">
                                    <ShieldCheck className="w-4 h-4" />
                                    Proveedor Verificado
                                </div>
                                <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter leading-none">
                                    {store.name.toUpperCase()}
                                </h1>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-6 text-zinc-400 font-bold uppercase text-[10px] tracking-widest">
                            <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-lime-400" />
                                México City, MX
                            </div>
                            <div className="flex items-center gap-2">
                                <Star className="w-4 h-4 text-lime-400 fill-lime-400" />
                                4.9 (120 Reseñas)
                            </div>
                            <div className="flex items-center gap-2">
                                <Users className="w-4 h-4 text-lime-400" />
                                +5k Eventos Exitosos
                            </div>
                        </div>
                    </div>

                    <QuickQuote
                        onEventCreated={() => alert("¡Solicitud enviada con éxito!")}
                        affiliateId={affiliateId ? parseInt(affiliateId) : undefined}
                    />
                </div>
            </section>

            {/* Services Grid */}
            <main className="max-w-7xl mx-auto py-20 px-8">
                <div className="flex flex-col gap-2 mb-12">
                    <h2 className="text-3xl font-black italic">NUESTROS <span className="text-lime-400">SERVICIOS</span></h2>
                    <div className="w-20 h-1 bg-lime-400" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {store.services.map((service) => (
                        <Link key={service.id} href={`/m/${slug}/${service.id}`}>
                            <Card className="bg-zinc-900/40 border-zinc-800 hover:border-lime-400/50 transition-all group relative overflow-hidden h-full flex flex-col cursor-pointer">
                                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="bg-lime-400 text-black p-2 rounded-full">
                                        <ArrowRight className="w-4 h-4" />
                                    </div>
                                </div>
                                <CardContent className="p-8 flex-1 flex flex-col">
                                    <div className="text-zinc-500 text-[10px] font-black tracking-widest uppercase mb-4">Paquete Premium</div>
                                    <h3 className="text-2xl font-black italic mb-3 group-hover:text-lime-400 transition-colors">{service.name}</h3>
                                    <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                                        {service.description || "Experiencia de alta gama diseñada para superar las expectativas más exigentes."}
                                    </p>
                                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-zinc-800/50">
                                        <div className="flex flex-col">
                                            <span className="text-zinc-500 text-[10px] font-bold uppercase">Desde</span>
                                            <span className="text-2xl font-black text-white">${service.base_price.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                {/* Affiliate Attribution Info */}
                {affiliateId && (
                    <div className="mt-20 p-6 bg-zinc-900/20 border border-zinc-800/50 rounded-2xl flex items-center gap-4 text-zinc-500 text-xs italic">
                        <Info className="w-4 h-4 text-lime-400" />
                        <span>Estás visitando este sitio a través de nuestra red de aliados. Tu reserva incluirá beneficios exclusivos de Reservas.Events.</span>
                    </div>
                )}
            </main>

            <footer className="border-t border-zinc-900 py-12 px-8">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-zinc-600 text-[10px] font-black tracking-widest uppercase">
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        Powered by Reservas.Events AI
                    </div>
                    <div className="flex gap-8">
                        <a href="#" className="hover:text-white transition-colors">Términos</a>
                        <a href="#" className="hover:text-white transition-colors">Privacidad</a>
                        <a href="#" className="hover:text-white transition-colors">Soporte</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
