"use client";

import { useState, useRef, useEffect } from 'react';

type Message = {
    role: 'user' | 'assistant';
    content: string;
    image?: string; // Base64 Data URL
};

export default function AIConcierge() {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: '✨ Bienvenido a Reservas.Events. Soy tu Concierge Personal. ¿Qué evento especial tienes en mente hoy? 🥂' }
    ]);
    const [input, setInput] = useState('');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSend = async () => {
        if ((!input.trim() && !selectedImage) || isLoading) return;

        const userMessage: Message = {
            role: 'user',
            content: input,
            image: selectedImage || undefined
        };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setSelectedImage(null);
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8000/api/v1/agents/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMessage].map(m => ({
                        role: m.role,
                        content: m.content
                    })),
                    images: selectedImage ? [selectedImage.split(',')[1]] : [] // Sólo la parte base64
                })
            });

            const data = await response.json();
            setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        } catch (error) {
            console.error("Chat Error:", error);
            setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Disculpa, hubo un error de conexión. ¿Podemos intentarlo de nuevo?' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] w-full max-w-2xl bg-[#0a0a0a] border border-[#C0FF00]/20 rounded-2xl shadow-2xl overflow-hidden glassmorphism">
            <div className="p-6 bg-[#C0FF00] text-black font-bold flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                    AI CONCIERGE | RESERVAS.EVENTS
                </div>
                <div className="text-xs uppercase tracking-widest opacity-70">Premium Experience</div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user'
                            ? 'bg-[#C0FF00] text-black font-medium'
                            : 'bg-zinc-900 text-zinc-100 border border-zinc-800'
                            }`}>
                            {msg.image && (
                                <img src={msg.image} alt="Upload" className="max-w-full rounded-lg mb-2 border border-[#C0FF00]/30" />
                            )}
                            {msg.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-zinc-900 p-4 rounded-2xl animate-pulse text-zinc-500 text-sm">
                            Escribiendo...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-zinc-800 bg-[#050505] space-y-4">
                {selectedImage && (
                    <div className="relative inline-block">
                        <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-lg border border-[#C0FF00]" />
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                        >
                            ×
                        </button>
                    </div>
                )}
                <div className="flex gap-2">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-zinc-800 text-zinc-400 p-3 rounded-xl hover:text-[#C0FF00] transition-colors"
                        title="Subir imagen de inspiración"
                    >
                        📷
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Escribe tu mensaje aquí..."
                        className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#C0FF00]/50 transition-all"
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading}
                        className="bg-[#C0FF00] text-black font-bold px-6 py-3 rounded-xl hover:bg-[#a8e000] active:scale-95 transition-all disabled:opacity-50"
                    >
                        Enviar
                    </button>
                </div>
            </div>

            <style jsx>{`
        .glassmorphism {
          background: rgba(10, 10, 10, 0.8);
          backdrop-filter: blur(10px);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #C0FF0033;
          border-radius: 10px;
        }
      `}</style>
        </div>
    );
}
