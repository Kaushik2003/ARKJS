'use client';

import { useSmartHome, RoomId } from '@/lib/store';
import { Lightbulb, Power } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface LightCardProps {
  id: RoomId;
  name: string;
  isOn: boolean;
  brightness: number;
}

export function LightCard({ id, name, isOn, brightness }: LightCardProps) {
  const { toggleLight, setLightBrightness } = useSmartHome();

  return (
    <div className="relative group select-none">
      {/* Backplate (Plastic/Metal Housing) */}
      <div className={clsx(
        "relative rounded-[2rem] p-6 transition-all duration-300 overflow-hidden",
        "bg-[#e0e5ec] shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)] border border-white/40",
        isOn ? "shadow-[inset_9px_9px_16px_rgb(163,177,198,0.6),inset_-9px_-9px_16px_rgba(255,255,255,0.5)] bg-[#dde1e7]" : ""
      )}>

        {/* Screw Details */}
        <div className="absolute top-4 left-4 w-2 h-2 rounded-full bg-zinc-400 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.3),1px_1px_1px_rgba(255,255,255,0.8)] flex items-center justify-center opacity-40">
           <div className="w-[1px] h-full bg-zinc-300 rotate-45 transform" />
           <div className="h-[1px] w-full bg-zinc-300 rotate-45 transform absolute" />
        </div>
        <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-zinc-400 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.3),1px_1px_1px_rgba(255,255,255,0.8)] flex items-center justify-center opacity-40">
           <div className="w-[1px] h-full bg-zinc-300 rotate-12 transform" />
           <div className="h-[1px] w-full bg-zinc-300 rotate-12 transform absolute" />
        </div>

        <div className="flex justify-between items-start mb-6 pt-2">
          {/* Status Indicator (LED) */}
          <div className={clsx(
            "w-3 h-3 rounded-full shadow-[inset_1px_1px_2px_rgba(0,0,0,0.2)] border border-white/20 transition-all duration-300",
            isOn
              ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8),inset_2px_2px_4px_rgba(255,255,255,0.5)]"
              : "bg-red-900/20"
          )} />

          {/* Toggle Button (Physical Rocker) */}
          <button
            onClick={() => toggleLight(id)}
            className={clsx(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 outline-none",
              isOn
                ? "bg-[#e0e5ec] text-yellow-500 shadow-[inset_3px_3px_6px_rgb(163,177,198,0.6),inset_-3px_-3px_6px_rgba(255,255,255,0.8)]"
                : "bg-[#e0e5ec] text-zinc-400 shadow-[5px_5px_10px_rgb(163,177,198,0.6),-5px_-5px_10px_rgba(255,255,255,0.8)] hover:text-zinc-600"
            )}
          >
            <Power size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="mb-6 px-1">
          <h3 className="text-xl font-bold mb-1 text-zinc-700 tracking-tight">{name}</h3>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Dimmer Module</p>
        </div>

        {/* Physical Slider Track */}
        <div className="relative h-14 w-full bg-[#e0e5ec] rounded-full shadow-[inset_4px_4px_8px_rgb(163,177,198,0.6),inset_-4px_-4px_8px_rgba(255,255,255,0.8)] p-1.5 overflow-hidden">
            {/* Range Input (Invisible overlay) */}
            <input
                type="range"
                min="0"
                max="100"
                value={brightness}
                onChange={(e) => setLightBrightness(id, parseInt(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
            />

            {/* Fill Level (Digital Display inside Track) */}
            <div
                className="absolute left-1.5 top-1.5 bottom-1.5 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 opacity-80 shadow-[0_0_15px_rgba(251,191,36,0.5)] transition-all duration-150 ease-out"
                style={{ width: `calc(${brightness}% - 12px)` }}
            />

            {/* Thumb (Physical Knob) */}
            <div
                className="absolute top-1.5 bottom-1.5 w-11 h-11 rounded-full bg-[#e0e5ec] shadow-[3px_3px_6px_rgb(163,177,198,0.6),-3px_-3px_6px_rgba(255,255,255,0.8)] flex items-center justify-center pointer-events-none transition-all duration-150 ease-out z-10"
                style={{ left: `calc(${brightness}% - 22px)` }}
            >
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-300 shadow-[inset_1px_1px_1px_rgba(0,0,0,0.2)]" />
            </div>

            {/* Markers */}
            <div className="absolute bottom-0 left-4 right-4 h-full flex justify-between items-center px-2 pointer-events-none opacity-20">
                {[0, 25, 50, 75, 100].map(v => (
                    <div key={v} className="w-0.5 h-1.5 bg-zinc-600 rounded-full" />
                ))}
            </div>
        </div>

        <div className="mt-2 text-center">
            <span className="text-[10px] font-mono font-medium text-zinc-400">{isOn ? `${brightness}%` : 'OFF'}</span>
        </div>

      </div>
    </div>
  );
}
