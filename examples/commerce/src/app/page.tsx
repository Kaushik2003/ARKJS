'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { ProductGrid } from '@/components/ProductGrid';
import { CartDrawer } from '@/components/Cart';
import { CommerceActions } from '@/components/CommerceActions';
import { CommandPalette } from '@/components/CommandPalette';
import { MessageSquare } from 'lucide-react';

export default function Home() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsChatOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsChatOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <main className="min-h-screen flex flex-col relative">
      {/* 1. Register AI Actions & Context */}
      <CommerceActions />

      {/* 2. Main UI */}
      <Header onCartClick={() => setIsCartOpen(true)} />

      {/* 3. Hero Banner */}
      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white p-8 text-center shadow-md relative overflow-hidden">
        <div className="relative z-10">
            <h1 className="text-4xl font-extrabold mb-2 drop-shadow-md">Welcome to ArkStore</h1>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Experience the future of shopping with our AI Assistant. <br/>
            Press <kbd className="bg-white/20 px-2 py-0.5 rounded font-mono text-sm mx-1 border border-white/30">Cmd+K</kbd> to start.
            </p>
            <button
                onClick={() => setIsChatOpen(true)}
                className="mt-4 bg-white text-blue-600 px-6 py-2 rounded-full font-bold shadow-lg hover:bg-gray-100 transition-colors flex items-center gap-2 mx-auto"
            >
                <MessageSquare size={18} />
                Start Chatting
            </button>
        </div>

        {/* Decorative Circles */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-900/20 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />
      </div>

      <ProductGrid />

      {/* 4. Overlays */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <CommandPalette isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      {/* Floating Action Button (FAB) */}
      {!isChatOpen && (
          <button
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-6 right-6 w-14 h-14 bg-amazon-accent text-amazon rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform z-40 border-2 border-white"
            title="Open AI Assistant (Cmd+K)"
          >
              <MessageSquare size={24} strokeWidth={2.5} />
          </button>
      )}
    </main>
  );
}
