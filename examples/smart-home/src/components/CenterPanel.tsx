'use client';

import { useSmartHome } from '@/lib/store';
import { Thermometer, Lock, ShieldCheck, ShieldAlert, Warehouse, Fan } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

export function CenterPanel() {
  const { thermostat, security, setThermostat, setSecurity } = useSmartHome();

  return (
    <div className="flex flex-col gap-6 h-full text-zinc-700">
      {/* Thermostat Module */}
      <div className="flex-1 bg-[#e0e5ec] rounded-[2.5rem] p-8 relative overflow-hidden shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)] border border-white/40">

        {/* Header Label */}
        <div className="flex items-center justify-between mb-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 drop-shadow-[1px_1px_1px_rgba(255,255,255,0.8)]">Climate Control</h2>
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.2),0_0_8px_rgba(34,197,94,0.6)]" />
        </div>

        <div className="flex flex-col items-center justify-center h-full pb-8">
            {/* The Physical Dial */}
            <div className="relative w-64 h-64 rounded-full bg-[#e0e5ec] shadow-[12px_12px_24px_rgb(163,177,198,0.6),-12px_-12px_24px_rgba(255,255,255,0.5)] flex items-center justify-center mb-8 group cursor-grab active:cursor-grabbing">

                {/* Metallic Bezel Ring */}
                <div className="absolute inset-0 rounded-full border-[6px] border-[#d1d9e6] shadow-[inset_3px_3px_6px_rgb(163,177,198,0.4),inset_-3px_-3px_6px_rgba(255,255,255,0.8)]" />

                {/* Inner Glass Face */}
                <div className={clsx(
                    "w-48 h-48 rounded-full flex flex-col items-center justify-center relative transition-all duration-700 backdrop-blur-md overflow-hidden",
                    "bg-gradient-to-br from-[#e0e5ec] to-[#ced6e0]",
                    "shadow-[inset_5px_5px_10px_rgb(163,177,198,0.5),inset_-5px_-5px_10px_rgba(255,255,255,0.8)]"
                )}>
                    {/* Temperature Value */}
                    <span className="text-6xl font-black text-zinc-600 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.8)] select-none">
                        {thermostat.temperature}°
                    </span>

                    {/* Status Text */}
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mt-2 drop-shadow-[1px_1px_0px_rgba(255,255,255,0.8)]">
                        Target: {thermostat.targetTemp}°
                    </span>

                    {/* Active Mode Glow */}
                    <div className={clsx(
                        "absolute inset-0 opacity-10 pointer-events-none transition-colors duration-500 mix-blend-overlay",
                        thermostat.mode === 'heat' ? "bg-orange-500" : thermostat.mode === 'cool' ? "bg-blue-500" : "bg-transparent"
                    )} />
                </div>
            </div>

            {/* Controls */}
            <div className="w-full max-w-sm flex items-center justify-between gap-4 px-4">
                <button
                    onClick={() => setThermostat({ targetTemp: thermostat.targetTemp - 1 })}
                    className="w-14 h-14 rounded-full bg-[#e0e5ec] shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] flex items-center justify-center text-zinc-500 font-bold text-2xl active:shadow-[inset_6px_6px_12px_rgb(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)] transition-all active:scale-95"
                >
                    -
                </button>

                {/* Mode Switcher (Concave Well) */}
                <div className="flex-1 h-14 rounded-full bg-[#e0e5ec] shadow-[inset_6px_6px_12px_rgb(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)] p-1.5 flex items-center justify-between px-2">
                    {['heat', 'off', 'cool'].map(mode => (
                        <button
                            key={mode}
                            onClick={() => setThermostat({ mode: mode as any, isOn: mode !== 'off' })}
                            className={clsx(
                                "h-10 px-4 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center",
                                thermostat.mode === mode
                                    ? "bg-[#e0e5ec] text-zinc-600 shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] transform scale-105"
                                    : "text-zinc-400 hover:text-zinc-500"
                            )}
                        >
                            {mode}
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => setThermostat({ targetTemp: thermostat.targetTemp + 1 })}
                    className="w-14 h-14 rounded-full bg-[#e0e5ec] shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] flex items-center justify-center text-zinc-500 font-bold text-2xl active:shadow-[inset_6px_6px_12px_rgb(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)] transition-all active:scale-95"
                >
                    +
                </button>
            </div>

        </div>
      </div>

      {/* Security Module */}
      <div className="flex-1 bg-[#e0e5ec] rounded-[2.5rem] p-8 relative overflow-hidden shadow-[9px_9px_16px_rgb(163,177,198,0.6),-9px_-9px_16px_rgba(255,255,255,0.5)] border border-white/40">

        <div className="flex items-center justify-between mb-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 drop-shadow-[1px_1px_1px_rgba(255,255,255,0.8)]">Security System</h2>
            <div className={clsx(
                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1),1px_1px_0px_rgba(255,255,255,1)]",
                security.isSystemArmed ? "bg-red-100 text-red-500" : "bg-green-100 text-green-500"
            )}>
                {security.isSystemArmed ? "Armed" : "Safe"}
            </div>
        </div>

        <div className="grid grid-cols-2 gap-6 h-full pb-8">
            {/* Front Door Toggle */}
            <button
                onClick={() => setSecurity({ isFrontDoorLocked: !security.isFrontDoorLocked })}
                className={clsx(
                    "rounded-2xl flex flex-col items-center justify-center gap-4 transition-all duration-300 relative overflow-hidden",
                    security.isFrontDoorLocked
                        ? "bg-[#e0e5ec] shadow-[inset_6px_6px_12px_rgb(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)] border-2 border-transparent"
                        : "bg-[#e0e5ec] shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] border-2 border-[#e6ebf5]"
                )}
            >
                <div className={clsx(
                    "p-4 rounded-full transition-colors",
                    security.isFrontDoorLocked ? "text-green-500 drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]" : "text-zinc-400"
                )}>
                    {security.isFrontDoorLocked ? <Lock size={32} /> : <Lock size={32} className="opacity-50" />}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Front Door</span>

                {/* LED Indicator */}
                <div className={clsx(
                    "absolute top-4 right-4 w-2 h-2 rounded-full shadow-[inset_1px_1px_2px_rgba(0,0,0,0.2)]",
                    security.isFrontDoorLocked ? "bg-green-500 shadow-[0_0_5px_#22c55e]" : "bg-red-400"
                )} />
            </button>

            {/* Garage Toggle */}
            <button
                onClick={() => setSecurity({ isGarageClosed: !security.isGarageClosed })}
                className={clsx(
                    "rounded-2xl flex flex-col items-center justify-center gap-4 transition-all duration-300 relative overflow-hidden",
                    security.isGarageClosed
                        ? "bg-[#e0e5ec] shadow-[inset_6px_6px_12px_rgb(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)] border-2 border-transparent"
                        : "bg-[#e0e5ec] shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] border-2 border-[#e6ebf5]"
                )}
            >
                <div className={clsx(
                    "p-4 rounded-full transition-colors",
                    security.isGarageClosed ? "text-zinc-400" : "text-orange-500 drop-shadow-[0_0_8px_rgba(249,115,22,0.4)]"
                )}>
                    <Warehouse size={32} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Garage</span>

                 {/* LED Indicator */}
                 <div className={clsx(
                    "absolute top-4 right-4 w-2 h-2 rounded-full shadow-[inset_1px_1px_2px_rgba(0,0,0,0.2)]",
                    security.isGarageClosed ? "bg-green-500" : "bg-orange-500 shadow-[0_0_5px_#f97316] animate-pulse"
                )} />
            </button>

            {/* Master Arm Switch (Wide Button) */}
            <button
                onClick={() => setSecurity({ isSystemArmed: !security.isSystemArmed })}
                className={clsx(
                    "col-span-2 mt-2 py-4 rounded-xl font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all active:scale-[0.98]",
                    security.isSystemArmed
                        ? "bg-[#e0e5ec] text-red-500 shadow-[inset_6px_6px_12px_rgb(163,177,198,0.6),inset_-6px_-6px_12px_rgba(255,255,255,0.5)]"
                        : "bg-[#e0e5ec] text-zinc-500 shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] hover:text-zinc-700"
                )}
            >
                {security.isSystemArmed ? <ShieldAlert size={18} /> : <ShieldCheck size={18} />}
                {security.isSystemArmed ? "Disarm System" : "Arm System"}
            </button>
        </div>

      </div>
    </div>
  );
}
