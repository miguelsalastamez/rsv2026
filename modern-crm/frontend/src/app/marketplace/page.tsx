"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Search,
    Filter,
    Star,
    MapPin,
    ArrowRight,
    Sparkles,
    ShieldCheck
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

interface Store {
    id: number;
    name: string;
    slug: string;
    description: string;
    logo_url?: string;
    rating?: number;
    reviews_count?: number;
}

export default function MarketplaceHome() {
    const [stores, setStores] = useState<Store[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchStores = async () => {
            try {
                // Mocking data for now as the endpoint might not be list-all friendly yet
                // Real implementation would fetch from /api/v1/public/stores
                const mockStores = [
                    {
                        id: 1,
                        name: "Luz & Sonido Pro",
                        slug: "luz-sonido-pro",
                        description: "Especialistas en iluminación arquitectónica y sonido de alta fidelidad para bodas.",
                        rating: 4.9,
                        reviews_count: 128
                    },
                    {
                        id: 2,
                        name: "Jardín Los Olivos",
                        slug: "jardin-los-olivos",
                        description: "El espacio más exclusivo de la ciudad para eventos sociales de hasta 500 personas.",
                        rating: 4.8,
                        reviews_count: 95
                    },
                    {
                        id: 3,
                        name: "Catering Gourmet MX",
                        slug: "catering-gourmet-mx",
                        description: "Alta cocina diseñada específicamente para banquetes y eventos corporativos de alto nivel.",
                        rating: 4.7,
                        reviews_count: 210
                    }
                ];
                setStores(mockStores);
            } catch (error) {
                console.error("Error fetching stores:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStores();
    }, []);

    return (
        <div className="flex-1 flex flex-col pt-12">
            {/* Hero Discovery */}
            <section className="max-w-7xl mx-auto px-4 w-full mb-20">
                <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="flex items-center gap-3">
                        <div className="h-[2px] w-12 bg-primary"></div>
                        <span className="text-primary font-black uppercase tracking-[0.3em] text-[10px]">Cloud Marketplace</span>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                        <div className="flex flex-col gap-4">
                            <h1 className="text-5xl md:text-8xl font-black tracking-tighter italic text-white leading-[0.9] uppercase">
                                Explore <br /><span className="text-primary drop-shadow-[0_0_30px_rgba(191,245,73,0.3)]">Vendors</span>
                            </h1>
                            <p className="text-zinc-500 max-w-xl font-medium text-lg mt-4">
                                Descubre los mejores proveedores del ecosistema Reservas.Events. Calidad verificada, precios transparentes e integración directa con tu pipeline.
                            </p>
                        </div>
                        <div className="flex-1 max-w-md w-full relative">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-500 size-5" />
                            <input
                                type="text"
                                placeholder="Buscar locales, DJ's, catering..."
                                className="w-full bg-card-dark border border-white/5 rounded-[2rem] py-6 pl-16 pr-8 text-white focus:border-primary outline-none transition-all placeholder:text-zinc-700 shadow-2xl"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories & Filters */}
            <section className="bg-surface-dark/30 border-y border-white/5 py-8 backdrop-blur-md mb-20">
                <div className="max-w-7xl mx-auto px-4 flex justify-between items-center overflow-x-auto gap-8 no-scrollbar">
                    <div className="flex items-center gap-4">
                        <Filter className="text-primary size-4" />
                        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Filtrar por:</span>
                        {['Todo', 'Jardines', 'Banquetes', 'Música', 'Decoración', 'Fotografía'].map(cat => (
                            <button key={cat} className="px-6 py-2 rounded-full bg-white/5 border border-white/5 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-all">
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Main Listing */}
            <section className="max-w-7xl mx-auto px-4 w-full mb-32">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {stores.map((store) => (
                        <Link key={store.id} href={`/m/${store.slug}`}>
                            <Card className="bg-card-dark border border-white/5 rounded-[2.5rem] overflow-hidden hover:border-primary/30 transition-all group h-full flex flex-col shadow-xl hover:shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                                <div className="h-48 bg-[url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center relative">
                                    <div className="absolute inset-0 bg-gradient-to-t from-card-dark via-transparent to-transparent opacity-90" />
                                    <div className="absolute top-6 right-6 px-3 py-1.5 bg-background-dark/80 backdrop-blur-md rounded-full border border-white/5 flex items-center gap-1.5">
                                        <Star className="size-3 text-primary fill-primary" />
                                        <span className="text-[10px] font-black text-white tabular-nums">{store.rating}</span>
                                    </div>
                                    <div className="absolute -bottom-6 left-8 size-16 bg-white rounded-2xl p-2 shadow-2xl overflow-hidden flex items-center justify-center">
                                        <div className="size-full bg-primary rounded-xl flex items-center justify-center text-black font-black italic text-xl">
                                            {store.name[0]}
                                        </div>
                                    </div>
                                </div>
                                <CardContent className="p-8 pt-12 flex flex-col gap-4 flex-1">
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2 text-[9px] font-black text-primary uppercase tracking-widest">
                                            <ShieldCheck className="size-3" />
                                            Verificado
                                        </div>
                                        <h3 className="text-2xl font-black italic text-white uppercase tracking-tighter group-hover:text-primary transition-colors">
                                            {store.name}
                                        </h3>
                                    </div>
                                    <p className="text-zinc-500 text-sm font-medium leading-relaxed line-clamp-2">
                                        {store.description}
                                    </p>
                                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-zinc-600">
                                            <MapPin className="size-3" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">CDMX, México</span>
                                        </div>
                                        <div className="flex items-center gap-1 text-primary text-[10px] font-black uppercase tracking-widest">
                                            Detalles
                                            <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}

                    {/* Coming Soon Card */}
                    <div className="bg-surface-dark/20 border border-white/5 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center group cursor-pointer hover:bg-surface-dark/30 transition-all">
                        <div className="size-16 rounded-full bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Sparkles className="size-8 text-zinc-800" />
                        </div>
                        <h4 className="text-white font-black italic uppercase tracking-tighter text-xl mb-2">Más Proveedores</h4>
                        <p className="text-zinc-600 text-xs font-bold uppercase tracking-wider">Únete a la red elite</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
