'use client';

import { useSmartHome } from '@/lib/store';
import { LightCard } from './LightCard';
import { CenterPanel } from './CenterPanel';
import { ActivityFeed } from './ActivityFeed';
import { SmartHomeActions } from './SmartHomeActions';
import { ActionChat } from './ActionChat';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { lights } = useSmartHome();

  return (
    <div className="min-h-screen bg-black text-white selection:bg-purple-500/30 selection:text-purple-200">
      {/* Background Gradient */}
      <div className="fixed inset-0 z-[-1] pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-black to-black opacity-40" />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-white/10 bg-black/50 backdrop-blur-xl flex items-center justify-between px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/20">
            A
          </div>
          <h1 className="text-lg font-bold tracking-tight">ArkJS <span className="text-muted-foreground font-normal">Command Center</span></h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-medium animate-pulse">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            SYSTEM ONLINE
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="pt-24 pb-12 px-6 lg:px-8 max-w-[1920px] mx-auto h-[calc(100vh-6rem)] grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Left Column: Lights (3 cols) */}
        <section className="lg:col-span-3 flex flex-col gap-4 h-full">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-2 sticky top-24 bg-black/80 backdrop-blur z-10 py-2">
            Lighting Control
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 overflow-y-auto pb-4 pr-2 custom-scrollbar">
            {lights.map(light => (
              <LightCard key={light.id} {...light} />
            ))}
          </div>
        </section>

        {/* Center Column: Climate & Security (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-6 h-full">
          <CenterPanel />
        </section>

        {/* Right Column: Activity Feed (4 cols) */}
        <section className="lg:col-span-4 h-full flex flex-col">
          <ActivityFeed />
        </section>

      </main>

      {/* Floating Chat Widget */}
      <ActionChat />

      {/* Invisible Logic Component */}
      <SmartHomeActions />
    </div>
  );
}
