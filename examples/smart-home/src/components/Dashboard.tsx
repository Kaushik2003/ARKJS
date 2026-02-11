'use client';

import { useSmartHome } from '@/lib/store';
import { LightCard } from './LightCard';
import { CenterPanel } from './CenterPanel';
import { ActivityFeed } from './ActivityFeed';
import { SmartHomeActions } from './SmartHomeActions';
import { ActionChat } from './ActionChat';

export default function Dashboard() {
  const { lights } = useSmartHome();

  return (
    <div className="min-h-screen bg-[#e0e5ec] text-zinc-700 font-sans selection:bg-zinc-300 selection:text-zinc-800">

      {/* Header Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 h-20 bg-[#e0e5ec] shadow-[0_4px_12px_rgba(163,177,198,0.2)] flex items-center justify-between px-8 border-b border-white/50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#e0e5ec] shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] flex items-center justify-center font-bold text-zinc-600">
            A
          </div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-600 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.8)]">
            ArkJS <span className="text-zinc-400 font-normal">HomeOS</span>
          </h1>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#e0e5ec] shadow-[inset_3px_3px_6px_rgb(163,177,198,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.8)] text-zinc-500 text-[10px] font-bold tracking-widest uppercase">
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]" />
            System Online
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-28 pb-12 px-6 lg:px-8 max-w-[1920px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">

        {/* Left Column: Lights (3 cols) */}
        <section className="lg:col-span-3 flex flex-col gap-6">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest pl-2 mb-2 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.8)]">
            Lighting Modules
          </h2>
          <div className="flex flex-col gap-6 overflow-y-auto pb-4 custom-scrollbar pr-2">
            {lights.map(light => (
              <LightCard key={light.id} {...light} />
            ))}
          </div>
        </section>

        {/* Center Column: Climate & Security (5 cols) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <CenterPanel />
        </section>

        {/* Right Column: Activity Feed (4 cols) */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest pl-2 mb-2 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.8)]">
            System Events
          </h2>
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
