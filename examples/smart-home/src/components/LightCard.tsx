'use client';

import { useSmartHome, RoomId } from '@/lib/store';
import { Lightbulb } from 'lucide-react';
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
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={clsx(
        "relative overflow-hidden rounded-2xl p-6 transition-all duration-500 cursor-pointer border backdrop-blur-sm group",
        isOn
          ? "bg-yellow-500/10 border-yellow-500/50 shadow-[0_0_30px_-5px_rgba(234,179,8,0.3)]"
          : "bg-zinc-900/50 border-white/10 hover:bg-zinc-800/50"
      )}
      onClick={() => toggleLight(id)}
    >
      <div className="flex justify-between items-start mb-6">
        <div className={clsx(
          "p-3 rounded-xl transition-colors duration-300",
          isOn ? "bg-yellow-500 text-black shadow-lg shadow-yellow-500/20" : "bg-zinc-800 text-zinc-400"
        )}>
          <Lightbulb size={24} className={isOn ? "fill-current" : ""} />
        </div>
        <div className={clsx(
          "text-xs font-mono font-bold uppercase tracking-wider px-2 py-1 rounded-md transition-colors",
          isOn ? "text-yellow-500 bg-yellow-500/10" : "text-zinc-500 bg-zinc-800"
        )}>
          {isOn ? `${brightness}%` : 'OFF'}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-bold mb-1 text-white tracking-tight">{name}</h3>
        <p className="text-xs text-zinc-400 font-medium uppercase tracking-widest opacity-60">Lighting</p>
      </div>

      {/* Slider */}
      <div
        className="relative h-12 bg-zinc-950/50 rounded-xl overflow-hidden border border-white/5 group/slider"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={clsx(
            "absolute left-0 top-0 h-full transition-all duration-300 ease-out",
            isOn ? "bg-gradient-to-r from-yellow-600/20 to-yellow-500/20" : "bg-zinc-800/20"
          )}
          style={{ width: `${brightness}%` }}
        />

        {/* Fill bar indicator */}
        <div
           className={clsx(
            "absolute left-0 bottom-0 h-1 transition-all duration-300",
            isOn ? "bg-yellow-500" : "bg-zinc-700"
           )}
           style={{ width: `${brightness}%` }}
        />

        <div className="absolute inset-0 flex items-center px-4 opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider w-full text-center pointer-events-none">
                Adjust Brightness
            </span>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={brightness}
          onChange={(e) => setLightBrightness(id, parseInt(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
        />
      </div>
    </motion.div>
  );
}
