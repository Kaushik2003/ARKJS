'use client';

import { useSmartHome } from '@/lib/store';
import { Thermometer, Lock, ShieldCheck, ShieldAlert, Warehouse } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'framer-motion';

export function CenterPanel() {
  const { thermostat, security, setThermostat, setSecurity } = useSmartHome();

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Thermostat */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 bg-zinc-900/50 border border-white/10 rounded-3xl p-8 relative overflow-hidden backdrop-blur-sm"
      >
        {/* Background glow effects */}
        <div className={clsx(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-[100px] transition-all duration-1000 opacity-20 pointer-events-none",
            thermostat.mode === 'heat' ? "bg-orange-500" : thermostat.mode === 'cool' ? "bg-blue-500" : "bg-transparent"
        )} />

        <div className="relative z-10 flex flex-col items-center justify-between h-full">
          <div className="flex items-center gap-3 self-start">
            <div className={clsx(
                "p-2 rounded-lg transition-colors",
                thermostat.mode === 'heat' ? "bg-orange-500/10 text-orange-500" :
                thermostat.mode === 'cool' ? "bg-blue-500/10 text-blue-500" : "bg-zinc-800 text-zinc-400"
            )}>
                <Thermometer size={20} />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Climate Control</h2>
          </div>

          <div className="relative group cursor-pointer" onClick={() => setThermostat({ isOn: !thermostat.isOn, mode: thermostat.isOn ? 'off' : 'heat' })}>
            {/* Main Circle */}
            <div className={clsx(
                "w-56 h-56 rounded-full border-8 flex flex-col items-center justify-center relative transition-all duration-500",
                thermostat.mode === 'heat' ? "border-orange-500 shadow-[0_0_50px_-10px_rgba(249,115,22,0.4)] bg-orange-950/20" :
                thermostat.mode === 'cool' ? "border-blue-500 shadow-[0_0_50px_-10px_rgba(59,130,246,0.4)] bg-blue-950/20" :
                "border-zinc-800 bg-zinc-900/50"
            )}>
                <div className="text-7xl font-black tabular-nums tracking-tighter text-white">
                {thermostat.temperature}°
                </div>
                <div className="text-sm font-medium text-zinc-400 mt-2 uppercase tracking-wider">
                Target: <span className="text-white">{thermostat.targetTemp}°</span>
                </div>

                {/* Status Dot */}
                <div className={clsx(
                    "absolute top-8 right-12 w-3 h-3 rounded-full transition-all duration-300",
                    thermostat.isOn ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" : "bg-zinc-700"
                )} />
            </div>
          </div>

          <div className="flex items-center gap-6 w-full max-w-xs justify-center">
            <button
              onClick={() => setThermostat({ targetTemp: thermostat.targetTemp - 1 })}
              className="w-14 h-14 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center text-2xl font-medium active:scale-95 transition-all"
            >
              -
            </button>

            <div className="flex-1 bg-zinc-950 rounded-xl p-1.5 flex gap-1 border border-white/5">
              {['heat', 'off', 'cool'].map((m) => (
                <button
                  key={m}
                  onClick={() => setThermostat({ mode: m as any, isOn: m !== 'off' })}
                  className={clsx(
                    "flex-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                    thermostat.mode === m
                      ? (m === 'heat' ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20" : m === 'cool' ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20" : "bg-zinc-700 text-white")
                      : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>

            <button
              onClick={() => setThermostat({ targetTemp: thermostat.targetTemp + 1 })}
              className="w-14 h-14 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white flex items-center justify-center text-2xl font-medium active:scale-95 transition-all"
            >
              +
            </button>
          </div>
        </div>
      </motion.div>

      {/* Security */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex-1 bg-zinc-900/50 border border-white/10 rounded-3xl p-8 relative overflow-hidden backdrop-blur-sm"
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className={clsx(
                "p-2 rounded-lg transition-colors",
                security.isSystemArmed ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
            )}>
                <ShieldCheck size={20} />
            </div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Perimeter Security</h2>
          </div>
          <div className={clsx(
            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
            security.isSystemArmed ? "bg-green-500/10 text-green-500 border-green-500/20 shadow-[0_0_15px_-5px_rgba(34,197,94,0.3)]" : "bg-red-500/10 text-red-500 border-red-500/20"
          )}>
            {security.isSystemArmed ? "System Armed" : "Disarmed"}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setSecurity({ isFrontDoorLocked: !security.isFrontDoorLocked })}
            className={clsx(
              "p-6 rounded-2xl border flex flex-col items-center gap-4 transition-all active:scale-95 group",
              security.isFrontDoorLocked
                ? "bg-zinc-900/80 border-green-500/30 hover:border-green-500/50"
                : "bg-red-500/5 border-red-500/30 hover:bg-red-500/10"
            )}
          >
            <div className={clsx(
                "p-4 rounded-full transition-all duration-300",
                security.isFrontDoorLocked ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500 shadow-lg shadow-red-500/20"
            )}>
                {security.isFrontDoorLocked ? <Lock size={32} /> : <Lock size={32} className="opacity-75" />}
            </div>
            <span className={clsx("text-xs font-bold uppercase tracking-widest", security.isFrontDoorLocked ? "text-green-500" : "text-red-500")}>
                {security.isFrontDoorLocked ? "Front Locked" : "Unlocked"}
            </span>
          </button>

          <button
            onClick={() => setSecurity({ isGarageClosed: !security.isGarageClosed })}
            className={clsx(
              "p-6 rounded-2xl border flex flex-col items-center gap-4 transition-all active:scale-95",
              security.isGarageClosed
                ? "bg-zinc-900/80 border-white/10 hover:border-white/20"
                : "bg-orange-500/5 border-orange-500/30 hover:bg-orange-500/10"
            )}
          >
            <div className={clsx(
                "p-4 rounded-full transition-all duration-300 relative",
                security.isGarageClosed ? "bg-zinc-800 text-zinc-400" : "bg-orange-500/10 text-orange-500 shadow-lg shadow-orange-500/20"
            )}>
                <Warehouse size={32} />
                {!security.isGarageClosed && <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-orange-500 rounded-full animate-ping" />}
            </div>
            <span className={clsx("text-xs font-bold uppercase tracking-widest", security.isGarageClosed ? "text-zinc-400" : "text-orange-500")}>
                {security.isGarageClosed ? "Garage Closed" : "Garage Open"}
            </span>
          </button>
        </div>

        <button
          onClick={() => setSecurity({ isSystemArmed: !security.isSystemArmed })}
          className={clsx(
            "w-full mt-6 py-4 rounded-2xl font-bold transition-all active:scale-[0.98] flex items-center justify-center gap-3 text-sm tracking-wider uppercase shadow-lg",
            security.isSystemArmed
              ? "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 shadow-red-500/5"
              : "bg-green-500 text-black hover:bg-green-400 shadow-green-500/20"
          )}
        >
          {security.isSystemArmed ? <ShieldAlert size={20}/> : <ShieldCheck size={20}/>}
          {security.isSystemArmed ? "Disarm System" : "Arm System"}
        </button>
      </motion.div>
    </div>
  );
}
