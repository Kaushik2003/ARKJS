'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { ProductGrid } from '@/components/ProductGrid';
import { CartDrawer } from '@/components/Cart';
import { CommerceActions } from '@/components/CommerceActions';
import { CommandPalette } from '@/components/CommandPalette';

export default function Home() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <main className="min-h-screen flex flex-col">
      {/* 1. Register AI Actions & Context */}
      <CommerceActions />

      {/* 2. Main UI */}
      <Header onCartClick={() => setIsCartOpen(true)} />

      {/* 3. Hero Banner (Static for demo) */}
      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white p-8 text-center shadow-md relative overflow-hidden">
        <div className="relative z-10">
            <h1 className="text-4xl font-extrabold mb-2 drop-shadow-md">Welcome to ArkStore</h1>
            <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Experience the future of shopping with our AI Assistant. <br/>
            Press <kbd className="bg-white/20 px-2 py-0.5 rounded font-mono text-sm mx-1 border border-white/30">Cmd+K</kbd> to start.
            </p>
        </div>

        {/* Decorative Circles */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-900/20 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />
      </div>

      <ProductGrid />

      {/* 4. Overlays */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <CommandPalette />
    </main>
  );
}
