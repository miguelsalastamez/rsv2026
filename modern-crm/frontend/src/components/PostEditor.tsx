"use client";

import React, { useState, useEffect } from 'react';
import {
    Save,
    Image as ImageIcon,
    Settings,
    Package,
    Tags,
    Plus,
    Trash2,
    GripVertical,
    FileText,
    Star,
    X,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

type TabType = 'general' | 'variations' | 'multimedia' | 'advanced';

// Types matching backend models
export interface ExtraOption {
    label: string;
    price: number;
}

export interface ExtraConfig {
    id: string;
    type: 'box' | 'radio' | 'select' | 'quantity';
    name: string;
    description?: string;
    price?: number;
    options?: ExtraOption[];
    pricing_type: 'per_booking' | 'per_person' | 'per_booking_per_day' | 'per_person_per_day';
    min?: number;
    max?: number;
}

export default function PostEditor({ serviceId }: { serviceId?: string }) {
    const [activeTab, setActiveTab] = useState<TabType>('general');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // General Form States
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('venue');

    const [extras, setExtras] = useState<ExtraConfig[]>([]);

    // Hydration fix state
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // Editor Modal state
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingExtraId, setEditingExtraId] = useState<string | null>(null);
    const [currentExtra, setCurrentExtra] = useState<ExtraConfig>({
        id: '',
        name: '',
        type: 'box',
        pricing_type: 'per_booking',
        price: 0,
        options: []
    });

    const openCreateModal = () => {
        setEditingExtraId(null);
        setCurrentExtra({
            id: `ext_${Date.now()}`, // Temporary generate unique ID
            name: '',
            description: '',
            type: 'box',
            pricing_type: 'per_booking',
            price: 0,
            options: []
        });
        setIsEditorOpen(true);
    };

    const openEditModal = (extraId: string) => {
        const extraToEdit = extras.find(e => e.id === extraId);
        if (extraToEdit) {
            setEditingExtraId(extraId);
            // Clone array of options if it exists so we edit a copy
            setCurrentExtra({
                ...extraToEdit,
                options: extraToEdit.options ? [...extraToEdit.options] : []
            });
            setIsEditorOpen(true);
        }
    };

    const saveCurrentExtra = () => {
        if (!currentExtra.name.trim()) {
            alert("El nombre es requerido");
            return;
        }

        if (editingExtraId) {
            setExtras(extras.map(e => e.id === editingExtraId ? currentExtra : e));
        } else {
            setExtras([...extras, currentExtra]);
        }
        setIsEditorOpen(false);
    };

    const deleteExtra = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm("¿Estás seguro de eliminar esta variación?")) {
            setExtras(extras.filter(extra => extra.id !== id));
        }
    };

    // Options management for radio/select types
    const addOption = () => {
        setCurrentExtra({
            ...currentExtra,
            options: [...(currentExtra.options || []), { label: 'Nueva Opción', price: 0 }]
        });
    };

    const updateOption = (index: number, field: keyof ExtraOption, value: any) => {
        const newOptions = [...(currentExtra.options || [])];
        newOptions[index] = { ...newOptions[index], [field]: value };
        setCurrentExtra({ ...currentExtra, options: newOptions });
    };

    const removeOption = (index: number) => {
        const newOptions = [...(currentExtra.options || [])];
        newOptions.splice(index, 1);
        setCurrentExtra({ ...currentExtra, options: newOptions });
    };

    useEffect(() => {
        if (serviceId) {
            const fetchService = async () => {
                setIsLoading(true);
                try {
                    const res = await fetch(`/api/v1/products/services/${serviceId}`);
                    if (res.ok) {
                        const data = await res.json();
                        setTitle(data.name || '');
                        setDescription(data.description || '');
                        setPrice(data.base_price?.toString() || '');
                        setCategory(data.service_type || 'venue');

                        if (typeof data.extras_config === 'string') {
                            try { setExtras(JSON.parse(data.extras_config)); } catch (e) { console.error("Parse error on extras_config", e); }
                        } else if (Array.isArray(data.extras_config)) {
                            setExtras(data.extras_config);
                        }
                    }
                } catch (error) {
                    console.error("Failed to load service", error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchService();
        }
    }, [serviceId]);

    const handleSaveService = async () => {
        setIsSaving(true);
        const payload = {
            name: title,
            description: description,
            base_price: parseFloat(price) || 0,
            service_type: category,
            extras_config: extras,
            // packages_config: []
        };

        try {
            const endpoint = serviceId ? `/api/v1/products/services/${serviceId}` : `/api/v1/products/services`;
            const method = serviceId ? 'PUT' : 'POST';

            const res = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert("Servicio guardado exitosamente");
            } else {
                alert("Error al guardar el servicio");
            }
        } catch (error) {
            console.error(error);
            alert("Error de red al guardar");
        } finally {
            setIsSaving(false);
        }
    };

    if (!mounted) return null; // Prevent hydration errors by only rendering on client

    if (isLoading) {
        return <div className="min-h-screen bg-background-dark flex items-center justify-center text-white"><Loader2 className="animate-spin size-8 text-primary" /></div>;
    }

    return (
        <div className="bg-background-dark min-h-screen text-white font-display">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-surface-dark/95 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-black italic tracking-tight">{serviceId ? 'EDITAR' : 'CREAR'} <span className="text-primary">PRODUCTO</span></h1>
                    <p className="text-xs text-white/50 tracking-widest uppercase mt-1">Gestión de Publicación</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-6 py-2.5 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all">
                        Descartar
                    </button>
                    <button disabled={isSaving} onClick={handleSaveService} className="disabled:opacity-50 px-6 py-2.5 rounded-xl bg-primary text-black text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(191,245,73,0.3)]">
                        {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} {isSaving ? 'Guardando...' : 'Guardar'}
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row gap-8">
                {/* Sidebar Navigation */}
                <aside className="w-full md:w-64 shrink-0 space-y-2">
                    <button
                        onClick={() => setActiveTab('general')}
                        className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                            activeTab === 'general' ? "bg-primary/10 text-primary border border-primary/20" : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <FileText className="size-4" /> General
                    </button>
                    <button
                        onClick={() => setActiveTab('variations')}
                        className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                            activeTab === 'variations' ? "bg-primary/10 text-primary border border-primary/20" : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <Package className="size-4" /> Variaciones
                        {extras.length > 0 && (
                            <span className="ml-auto bg-primary text-black text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">{extras.length}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('multimedia')}
                        className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                            activeTab === 'multimedia' ? "bg-primary/10 text-primary border border-primary/20" : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <ImageIcon className="size-4" /> Multimedia
                    </button>
                    <button
                        onClick={() => setActiveTab('advanced')}
                        className={cn(
                            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all",
                            activeTab === 'advanced' ? "bg-primary/10 text-primary border border-primary/20" : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                    >
                        <Settings className="size-4" /> Avanzado
                    </button>
                </aside>

                {/* Main Content Area */}
                <div className="flex-1 bg-surface-dark border border-white/5 rounded-3xl p-8 shadow-2xl">
                    {activeTab === 'general' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <h2 className="text-2xl font-bold mb-2">Información General</h2>
                                <p className="text-sm text-white/50">Detalles principales que verán tus clientes al buscar tu servicio.</p>
                            </div>

                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-primary">Título del Servicio</label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="w-full bg-background-dark border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-all placeholder:text-white/30"
                                        placeholder="Ej. Salón Jardín Los Olivos"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-primary">Descripción Larga</label>
                                    <textarea
                                        className="w-full bg-background-dark border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-all placeholder:text-white/30 min-h-[150px] resize-y"
                                        placeholder="Describe a detalle tu servicio, qué incluye y por qué deberían elegirte..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-5">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-primary">Precio Base Estimado</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">$</span>
                                            <input
                                                type="number"
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                className="w-full bg-background-dark border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white focus:border-primary/50 outline-none transition-all"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest text-primary">Categoría Principal</label>
                                        <select
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            className="w-full bg-background-dark border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="venue">Locación / Salón</option>
                                            <option value="catering">Banquete y Catering</option>
                                            <option value="staff">Staff y Personal</option>
                                            <option value="music">Música / DJ</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'variations' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold mb-2">Bloques de Variaciones</h2>
                                    <p className="text-sm text-white/50">Configura opciones, extras (menús, pistas) y personalizaciones para este servicio.</p>
                                </div>
                                <button onClick={openCreateModal} className="shrink-0 size-10 rounded-full bg-primary flex items-center justify-center text-black font-bold hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(191,245,73,0.3)]">
                                    <Plus className="size-5" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                {extras.length === 0 ? (
                                    <div className="border border-white/10 border-dashed rounded-2xl p-8 text-center bg-black/50">
                                        <Package className="size-8 mx-auto mb-2 text-white/20" />
                                        <p className="font-bold text-white/50 mb-1">Sin variaciones configuradas</p>
                                        <p className="text-xs text-white/30">Añade opciones extra para personalizar la reserva de tu cliente.</p>
                                    </div>
                                ) : (
                                    extras.map((extra, idx) => (
                                        <div key={idx} onClick={() => openEditModal(extra.id)} className="border border-white/10 rounded-2xl bg-black p-1 flex items-center cursor-pointer hover:border-primary/50 transition-colors group">
                                            <div className="p-3 text-white/30 group-hover:text-primary transition-colors cursor-grab active:cursor-grabbing"><GripVertical className="size-5" /></div>
                                            <div className="flex-1 py-3 px-2 flex items-center justify-between">
                                                <div>
                                                    <p className="font-bold">{extra.name}</p>
                                                    <p className="text-[10px] text-white/50 uppercase tracking-widest mt-0.5">
                                                        Tipo: <span className="text-white/80">{extra.type}</span> • Cobro: <span className="text-white/80">{extra.pricing_type.replace(/_/g, ' ')}</span>
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1 px-4">
                                                    <div className="px-3" onClick={(e) => deleteExtra(extra.id, e)}>
                                                        <Trash2 className="size-4 text-white/30 hover:text-red-400 transition-colors" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'multimedia' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <h2 className="text-2xl font-bold mb-2">Galería Multimedia</h2>
                                <p className="text-sm text-white/50">Subida de fotos en progreso...</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'advanced' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div>
                                <h2 className="text-2xl font-bold mb-2">Configuración Avanzada</h2>
                                <p className="text-sm text-white/50">Ajustes de SEO en progreso...</p>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Variation Editor Modal */}
            <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
                <DialogContent className="bg-surface-dark border-white/10 text-white max-w-2xl gap-0 p-0 overflow-hidden shadow-2xl">
                    <DialogHeader className="p-6 pb-4 border-b border-white/10">
                        <DialogTitle className="text-xl font-bold italic tracking-tight uppercase">
                            {editingExtraId ? 'Editar Variación' : 'Nueva Variación'}
                        </DialogTitle>
                        <DialogDescription className="text-white/50 text-xs uppercase tracking-widest">
                            Configura cómo se comportará este extra en el checkout
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-6 max-h-[60vh] overflow-y-auto space-y-6">
                        {/* Name & Desc */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-primary">Nombre Mostrado</label>
                                <input
                                    type="text"
                                    value={currentExtra.name}
                                    onChange={(e) => setCurrentExtra({ ...currentExtra, name: e.target.value })}
                                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-primary/50 outline-none transition-all"
                                    placeholder="Ej. Barra de Cócteles, Pista Iluminada..."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-primary">Descripción Mínima (Opcional)</label>
                                <input
                                    type="text"
                                    value={currentExtra.description || ''}
                                    onChange={(e) => setCurrentExtra({ ...currentExtra, description: e.target.value })}
                                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-primary/50 outline-none transition-all"
                                    placeholder="Ej. Incluye cristalería y hielos"
                                />
                            </div>
                        </div>

                        {/* Types and Pricing Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-primary">Tipo de Interfaz</label>
                                <select
                                    value={currentExtra.type}
                                    onChange={(e) => setCurrentExtra({ ...currentExtra, type: e.target.value as any })}
                                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-sm text-white outline-none"
                                >
                                    <option value="box">Botón Simple (Checkbox)</option>
                                    <option value="radio">Radio Buttons (Una opción)</option>
                                    <option value="select">Menú Desplegable (Dropdown)</option>
                                    <option value="quantity">Selector de Cantidad (-/+)</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-primary">¿Cómo se cobra?</label>
                                <select
                                    value={currentExtra.pricing_type}
                                    onChange={(e) => setCurrentExtra({ ...currentExtra, pricing_type: e.target.value as any })}
                                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-sm text-white outline-none"
                                >
                                    <option value="per_booking">Precio Fijo (1 vez)</option>
                                    <option value="per_person">Precio por Invitado</option>
                                    <option value="per_booking_per_day">Precio Fijo x Día</option>
                                    <option value="per_person_per_day">Por Invitado x Día</option>
                                </select>
                            </div>
                        </div>

                        {/* Conditional Rendering based on Type */}
                        {(currentExtra.type === 'box' || currentExtra.type === 'quantity') && (
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-primary">Costo Adicional</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50 text-sm">$</span>
                                    <input
                                        type="number"
                                        value={currentExtra.price || 0}
                                        onChange={(e) => setCurrentExtra({ ...currentExtra, price: parseFloat(e.target.value) || 0 })}
                                        className="w-full bg-black border border-white/10 rounded-xl pl-7 pr-4 py-2 text-sm text-white focus:border-primary/50 outline-none transition-all"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Min / Max for Quantity type */}
                        {currentExtra.type === 'quantity' && (
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-white/50">Mínimo Permitido</label>
                                    <input type="number"
                                        value={currentExtra.min ?? 0}
                                        onChange={(e) => setCurrentExtra({ ...currentExtra, min: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-sm text-white" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-widest text-white/50">Máximo Permitido (Opcional)</label>
                                    <input type="number"
                                        value={currentExtra.max ?? ''}
                                        onChange={(e) => setCurrentExtra({ ...currentExtra, max: parseInt(e.target.value) || undefined })}
                                        className="w-full bg-black border border-white/10 rounded-xl px-4 py-2 text-sm text-white" />
                                </div>
                            </div>
                        )}

                        {(currentExtra.type === 'radio' || currentExtra.type === 'select') && (
                            <div className="space-y-4 pt-2 border-t border-white/5">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold uppercase tracking-widest text-primary">Opciones Disponibles</label>
                                    <button onClick={addOption} className="text-xs text-primary flex items-center gap-1 hover:underline">
                                        <Plus className="size-3" /> Añadir Opción
                                    </button>
                                </div>

                                {currentExtra.options && currentExtra.options.length > 0 ? (
                                    <div className="space-y-2">
                                        {currentExtra.options.map((opt, i) => (
                                            <div key={i} className="flex gap-2 items-center">
                                                <input
                                                    type="text"
                                                    value={opt.label}
                                                    onChange={(e) => updateOption(i, 'label', e.target.value)}
                                                    placeholder="Ej. Básico"
                                                    className="flex-1 bg-black border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none"
                                                />
                                                <div className="relative w-32 shrink-0">
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50 text-xs">$</span>
                                                    <input
                                                        type="number"
                                                        value={opt.price}
                                                        onChange={(e) => updateOption(i, 'price', parseFloat(e.target.value) || 0)}
                                                        className="w-full bg-black border border-white/10 rounded-xl pl-6 pr-2 py-2 text-sm text-white outline-none"
                                                    />
                                                </div>
                                                <button onClick={() => removeOption(i)} className="p-2 text-white/30 hover:text-red-400">
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-white/30 text-center py-4 bg-black/50 border border-white/5 border-dashed rounded-xl">No hay opciones. Añade al menos una.</p>
                                )}
                            </div>
                        )}
                    </div>

                    <DialogFooter className="p-4 border-t border-white/10 bg-black/50 flex items-center justify-end gap-3">
                        <button onClick={() => setIsEditorOpen(false)} className="px-6 py-2 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all">
                            Cancelar
                        </button>
                        <button onClick={saveCurrentExtra} className="px-6 py-2 rounded-xl bg-primary text-black text-xs font-black uppercase tracking-widest flex items-center gap-2 hover:bg-primary/90 transition-all shadow-[0_0_15px_rgba(191,245,73,0.3)]">
                            <Save className="size-4" /> Aplicar
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}
