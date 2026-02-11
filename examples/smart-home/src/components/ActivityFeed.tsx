'use client';

import { useSmartHome } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Bot, User } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns'; // Assuming date-fns is available or we use native

export function ActivityFeed() {
  const { activityLog } = useSmartHome();

  return (
    <div className="h-full bg-card border border-border rounded-3xl flex flex-col overflow-hidden">
      <div className="p-6 border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-10 flex justify-between items-center">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Activity className="text-blue-500" />
          Activity Log
        </h2>
        <div className="text-xs text-muted-foreground font-mono">
          {activityLog.length} EVENTS
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative">
        <AnimatePresence initial={false}>
          {activityLog.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              layout
              className={clsx(
                "p-4 rounded-xl border flex gap-3 text-sm relative overflow-hidden group hover:border-primary/20 transition-colors",
                log.source === 'AI'
                  ? "bg-purple-500/5 border-purple-500/20 shadow-[inset_0_0_20px_-10px_rgba(168,85,247,0.1)]"
                  : "bg-blue-500/5 border-blue-500/20 shadow-[inset_0_0_20px_-10px_rgba(59,130,246,0.1)]"
              )}
            >
              <div className={clsx(
                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
                log.source === 'AI' ? "bg-purple-500 text-white" : "bg-blue-500 text-white"
              )}>
                {log.source === 'AI' ? <Bot size={16} /> : <User size={16} />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <span className={clsx(
                    "text-xs font-bold uppercase tracking-wider",
                    log.source === 'AI' ? "text-purple-400" : "text-blue-400"
                  )}>
                    {log.source} ACTION
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                <p className="text-foreground leading-relaxed break-words">
                  {log.message}
                </p>
              </div>

              {/* Decorative line */}
              <div className={clsx(
                "absolute bottom-0 left-0 h-0.5 w-full transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left",
                log.source === 'AI' ? "bg-purple-500" : "bg-blue-500"
              )} />
            </motion.div>
          ))}
        </AnimatePresence>

        {activityLog.length === 0 && (
          <div className="text-center py-12 text-muted-foreground opacity-50 flex flex-col items-center gap-2">
            <Activity size={48} className="text-border" />
            <p>No activity recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
