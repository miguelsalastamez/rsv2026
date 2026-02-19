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
            <div className="flex gap-6 min-w-max p-4">
                {columns.map((column) => (
                    <div
                        key={column.id}
                        className="w-80 flex flex-col gap-4"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDrop(column.id)}
                    >
                        <div className="flex justify-between items-center px-2">
                            <h3 className="text-[#C0FF00] font-black uppercase tracking-tighter text-sm">
                                {column.title}
                            </h3>
                            <span className="bg-zinc-800 text-zinc-400 text-[10px] px-2 py-0.5 rounded-full">
                                {column.items.length}
                            </span>
                        </div>

                        <div className="flex flex-col gap-3 min-h-[500px] bg-zinc-900/30 p-3 rounded-2xl border border-zinc-800/50 backdrop-blur-sm transition-colors hover:bg-zinc-900/50">
                            {column.items.map((item) => (
                                <div
                                    key={`${item.type}-${item.id}`}
                                    draggable
                                    onDragStart={() => handleDragStart(item.id, item.type)}
                                    className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl hover:border-[#C0FF00]/40 transition-all cursor-grab active:cursor-grabbing group shadow-lg"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${item.type === 'lead' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                                            }`}>
                                            {item.type}
                                        </span>
                                        <span className="text-zinc-600 text-[10px]">
                                            {item.date ? new Date(item.date).toLocaleDateString() : '--/--/--'}
                                        </span>
                                    </div>

                                    <h4 className="text-zinc-100 font-bold text-sm group-hover:text-[#C0FF00] transition-colors">
                                        {item.title}
                                    </h4>
                                    <p className="text-zinc-500 text-xs mb-3 truncate">
                                        {item.subtitle}
                                    </p>

                                    {item.amount > 0 && (
                                        <div className="flex justify-between items-center pt-3 border-t border-zinc-800/50 mb-3">
                                            <span className="text-zinc-500 text-[10px]">VALOR PACTADO</span>
                                            <span className="text-[#C0FF00] font-black text-sm">
                                                ${item.amount.toLocaleString()}
                                            </span>
                                        </div>
                                    )}

                                    {item.type === 'event' && (
                                        <button
                                            onClick={() => downloadContract(item.id)}
                                            className="w-full mt-2 bg-[#C0FF00] text-black text-[10px] font-black py-2 rounded-lg hover:bg-white transition-colors flex items-center justify-center gap-2"
                                        >
                                            📄 DESCARGAR CONTRATO
                                        </button>
                                    )}
                                </div>
                            ))}

                            {column.items.length === 0 && (
                                <div className="flex-1 flex items-center justify-center border-2 border-dashed border-zinc-800/30 rounded-xl text-zinc-700 text-xs text-center p-8">
                                    Arrastra aquí para avanzar
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
