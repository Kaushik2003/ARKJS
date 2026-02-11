'use client';

import { useSmartHome, RoomId } from '@/lib/store';
import { Lightbulb, Sun, Moon } from 'lucide-react';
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
        "relative overflow-hidden rounded-2xl p-4 transition-colors duration-300 cursor-pointer border border-border",
        isOn
          ? "bg-yellow-500/10 border-yellow-500/50 shadow-[0_0_20px_-5px_rgba(234,179,8,0.3)]"
          : "bg-card hover:bg-card/80"
      )}
      onClick={() => toggleLight(id)}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={clsx(
          "p-2 rounded-full",
          isOn ? "bg-yellow-500 text-black" : "bg-muted text-muted-foreground"
        )}>
          <Lightbulb size={24} className={isOn ? "fill-current" : ""} />
        </div>
        <div className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
          {isOn ? `${brightness}%` : 'OFF'}
        </div>
      </div>

      <h3 className="text-lg font-bold mb-1">{name}</h3>
      <p className="text-xs text-muted-foreground mb-4">Smart Light</p>

      {/* Slider stops propagation to prevent toggling when dragging */}
      <div
        className="relative h-2 bg-muted rounded-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={clsx("absolute left-0 top-0 h-full transition-all duration-300", isOn ? "bg-yellow-500" : "bg-muted-foreground/20")}
          style={{ width: `${brightness}%` }}
        />
        <input
          type="range"
          min="0"
          max="100"
          value={brightness}
          onChange={(e) => setLightBrightness(id, parseInt(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-ew-resize"
        />
      </div>
    </motion.div>
  );
}
