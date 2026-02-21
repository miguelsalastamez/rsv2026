"use client";

import { useState, useEffect } from 'react';

type KanbanItem = {
    id: number;
    title: string;
    subtitle: string;
    status: string;
    type: 'lead' | 'event';
    amount: number;
    date: string;
};

type KanbanColumn = {
    id: string;
    title: string;
    items: KanbanItem[];
};

export default function SalesKanban() {
    const [columns, setColumns] = useState<KanbanColumn[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [draggingItem, setDraggingItem] = useState<{ id: number, type: string } | null>(null);

    useEffect(() => {
        fetchBoard();
    }, []);

    const fetchBoard = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/v1/kanban/');
            const data = await response.json();
            setColumns(data.columns);
        } catch (error) {
            console.error("Error fetching board:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDragStart = (id: number, type: string) => {
        setDraggingItem({ id, type });
    };

    const handleDrop = async (newStatus: string) => {
        if (!draggingItem) return;

        // Optimistic update
        const updatedColumns = [...columns];
        let foundItem: KanbanItem | undefined;

        // Remove from old column
        updatedColumns.forEach(col => {
            const index = col.items.findIndex(i => i.id === draggingItem.id && i.type === draggingItem.type);
            if (index !== -1) {
                foundItem = col.items.splice(index, 1)[0];
            }
        });

        if (foundItem) {
            foundItem.status = newStatus;
            const targetCol = updatedColumns.find(c => c.id === newStatus);
            if (targetCol) targetCol.items.push(foundItem);
            setColumns(updatedColumns);

            // Sync with backend
            try {
                await fetch(`http://localhost:8000/api/v1/kanban/update-status?item_id=${draggingItem.id}&item_type=${draggingItem.type}&new_status=${newStatus}`, {
                    method: 'POST'
                });
            } catch (error) {
                console.error("Error updating status:", error);
                fetchBoard(); // Rollback
            }
        }

        setDraggingItem(null);
    };

    const downloadContract = async (eventId: number) => {
        try {
            const response = await fetch(`http://localhost:8000/api/v1/sales/events/${eventId}/contract`);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Contrato_Evento_${eventId}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (error) {
            alert("Error al descargar el contrato");
        }
    };

    if (isLoading) return (
        <div className="w-full h-96 flex items-center justify-center text-[#C0FF00] animate-pulse">
            Cargando Tablero de Ventas...
        </div>
    );

    return (
        <div className="w-full overflow-x-auto pb-8 custom-scrollbar">
            <div className="flex gap-8 min-w-max p-4">
                {columns.map((column) => (
                    <div
                        key={column.id}
                        className="w-80 flex flex-col gap-6"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(column.id)}
                    >
                        <div className="flex justify-between items-center px-4">
                            <h3 className="text-primary font-black uppercase tracking-widest text-[10px]">
                                {column.title}
                            </h3>
                            <span className="bg-surface-dark border border-white/10 text-zinc-400 text-[10px] px-2.5 py-0.5 rounded-full font-bold">
                                {column.items.length}
                            </span>
                        </div>

                        <div className="flex flex-col gap-4 min-h-[600px] bg-surface-dark/30 p-4 rounded-[2rem] border border-white/5 backdrop-blur-md transition-all hover:bg-surface-dark/40">
                            {column.items.map((item) => (
                                <div
                                    key={`${item.type}-${item.id}`}
                                    draggable
                                    onDragStart={() => handleDragStart(item.id, item.type)}
                                    className="bg-card-dark border border-white/5 p-5 rounded-2xl hover:border-primary/40 transition-all cursor-grab active:cursor-grabbing group shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_10px_30px_rgba(191,245,73,0.1)]"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <span className={`text-[8px] uppercase font-black px-2 py-1 rounded-md tracking-widest border ${item.type === 'lead' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-primary/10 text-primary border-primary/20'
                                            }`}>
                                            {item.type}
                                        </span>
                                        <span className="text-zinc-600 text-[9px] font-bold uppercase tracking-tighter">
                                            {item.date ? new Date(item.date).toLocaleDateString() : '--/--/--'}
                                        </span>
                                    </div>

                                    <h4 className="text-white font-bold text-[13px] group-hover:text-primary transition-colors leading-tight mb-1">
                                        {item.title}
                                    </h4>
                                    <p className="text-zinc-500 text-[11px] mb-4 truncate italic">
                                        {item.subtitle}
                                    </p>

                                    {item.amount > 0 && (
                                        <div className="flex justify-between items-center pt-4 border-t border-white/5 mb-4">
                                            <span className="text-zinc-500 text-[9px] font-black tracking-widest uppercase">VALOR</span>
                                            <span className="text-primary font-black text-sm tracking-tighter">
                                                ${item.amount.toLocaleString()}
                                            </span>
                                        </div>
                                    )}

                                    {item.type === 'event' && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); downloadContract(item.id); }}
                                            className="w-full mt-2 bg-primary text-black text-[9px] font-black py-2.5 rounded-xl hover:bg-white transition-all flex items-center justify-center gap-2 uppercase tracking-widest"
                                        >
                                            📄 Contrato
                                        </button>
                                    )}
                                </div>
                            ))}

                            {column.items.length === 0 && (
                                <div className="flex-1 flex items-center justify-center border-2 border-dashed border-white/5 rounded-2xl text-zinc-700 text-[10px] font-black uppercase tracking-widest text-center p-8">
                                    Pipeline Empty
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
