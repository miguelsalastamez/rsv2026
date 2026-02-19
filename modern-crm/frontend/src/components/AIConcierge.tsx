"use client";

import { useState, useRef, useEffect } from 'react';

type Message = {
    role: 'user' | 'assistant';
    content: string;
};

export default function AIConcierge() {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: '✨ Bienvenido a Reservas.Events. Soy tu Concierge Personal. ¿Qué evento especial tienes en mente hoy? 🥂' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8000/api/v1/agents/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMessage].map(m => ({
                        role: m.role,
                        content: m.content
                    }))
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

            <div className="p-4 border-t border-zinc-800 bg-[#050505]">
                <div className="flex gap-2">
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
