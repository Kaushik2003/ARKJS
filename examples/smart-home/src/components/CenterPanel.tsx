'use client';

import { useSmartHome } from '@/lib/store';
import { Thermometer, Lock, ShieldCheck, ShieldAlert, DoorClosed, DoorOpen, Warehouse, Zap } from 'lucide-react';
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
        className="flex-1 bg-card border border-border rounded-3xl p-6 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-card to-background z-0" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full gap-4">
          <div className="flex items-center gap-2 mb-2">
            <Thermometer className={thermostat.mode === 'heat' ? 'text-orange-500' : thermostat.mode === 'cool' ? 'text-blue-500' : 'text-gray-400'} />
            <h2 className="text-xl font-bold tracking-tight">Thermostat</h2>
          </div>

          <div className={clsx(
            "w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center relative transition-colors duration-500",
            thermostat.mode === 'heat' ? "border-orange-500 shadow-[0_0_40px_-10px_rgba(249,115,22,0.5)]" :
            thermostat.mode === 'cool' ? "border-blue-500 shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)]" :
            "border-gray-700"
          )}>
            <div className="text-6xl font-black tabular-nums tracking-tighter">
              {thermostat.temperature}°
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              Target: {thermostat.targetTemp}°
            </div>

            {/* Status indicator */}
            {thermostat.isOn && (
              <div className="absolute top-4 right-8 w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            )}
          </div>

          <div className="flex items-center gap-4 mt-4 w-full justify-center">
            <button
              onClick={() => setThermostat({ targetTemp: thermostat.targetTemp - 1 })}
              className="w-12 h-12 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-xl font-bold active:scale-95 transition-transform"
            >
              -
            </button>
            <div className="flex gap-2 bg-muted p-1 rounded-full">
              {['heat', 'off', 'cool'].map((m) => (
                <button
                  key={m}
                  onClick={() => setThermostat({ mode: m as any, isOn: m !== 'off' })}
                  className={clsx(
                    "px-4 py-1.5 rounded-full text-xs font-medium transition-all capitalize",
                    thermostat.mode === m
                      ? (m === 'heat' ? "bg-orange-500 text-white" : m === 'cool' ? "bg-blue-500 text-white" : "bg-gray-600 text-white")
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              onClick={() => setThermostat({ targetTemp: thermostat.targetTemp + 1 })}
              className="w-12 h-12 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center text-xl font-bold active:scale-95 transition-transform"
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
        className="flex-1 bg-card border border-border rounded-3xl p-6 relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className={security.isSystemArmed ? "text-green-500" : "text-muted-foreground"} />
            <h2 className="text-xl font-bold">Security</h2>
          </div>
          <div className={clsx(
            "px-3 py-1 rounded-full text-xs font-bold border",
            security.isSystemArmed ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
          )}>
            {security.isSystemArmed ? "ARMED" : "DISARMED"}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setSecurity({ isFrontDoorLocked: !security.isFrontDoorLocked })}
            className={clsx(
              "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all active:scale-95",
              security.isFrontDoorLocked ? "bg-green-500/10 border-green-500/20 text-green-500" : "bg-red-500/10 border-red-500/20 text-red-500"
            )}
          >
            {security.isFrontDoorLocked ? <Lock size={28} /> : <Lock size={28} className="opacity-50" />}
            <span className="text-xs font-bold">{security.isFrontDoorLocked ? "LOCKED" : "UNLOCKED"}</span>
          </button>

          <button
            onClick={() => setSecurity({ isGarageClosed: !security.isGarageClosed })}
            className={clsx(
              "p-4 rounded-xl border flex flex-col items-center gap-2 transition-all active:scale-95",
              security.isGarageClosed ? "bg-secondary border-transparent" : "bg-orange-500/10 border-orange-500/20 text-orange-500"
            )}
          >
            <div className="relative">
                <Warehouse size={28} />
                {!security.isGarageClosed && <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />}
            </div>
            <span className="text-xs font-bold">{security.isGarageClosed ? "CLOSED" : "OPEN"}</span>
          </button>
        </div>

        <button
          onClick={() => setSecurity({ isSystemArmed: !security.isSystemArmed })}
          className={clsx(
            "w-full mt-4 py-3 rounded-xl font-bold transition-colors active:scale-95 flex items-center justify-center gap-2",
            security.isSystemArmed
              ? "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20"
              : "bg-green-500 text-black hover:bg-green-400"
          )}
        >
          {security.isSystemArmed ? <ShieldAlert size={18}/> : <ShieldCheck size={18}/>}
          {security.isSystemArmed ? "DISARM SYSTEM" : "ARM SYSTEM"}
        </button>
      </motion.div>
    </div>
  );
}
