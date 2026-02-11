'use client';

import { useArkRuntime } from '@arkjs/core';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, X, Maximize2, Minimize2, Loader2, Sparkles } from 'lucide-react';
import clsx from 'clsx';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export function ActionChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "ArkJS Assistant Online. How can I help you manage your home today?" }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Runtime integration
  const runtime = useArkRuntime();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  useEffect(() => {
    const unsubStart = runtime.subscribe((event) => {
        if (event.type === 'tool:start') {
            setIsThinking(true);
        }
        if (event.type === 'tool:end' || event.type === 'error') {
            setIsThinking(false);
        }
    });
    return () => { unsubStart(); };
  }, [runtime]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs as any);
    setInput('');
    setIsThinking(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMsgs }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();

      if (data.choices?.[0]?.message?.tool_calls) {
          const toolCalls = data.choices[0].message.tool_calls;
          const toolOutputs = [];

          for (const toolCall of toolCalls) {
              const { name, arguments: args } = toolCall.function;
              const toolName = name; // e.g. SmartHomeActions_controlLights

              try {
                  const inputArgs = JSON.parse(args);

                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `Processing command: ${toolName.replace('SmartHomeActions_', '').replace(/_/g, ' ')}...`
                  }]);

                  // Resolve action ID from tool name
                  const actions = runtime.getActionsByToolName(toolName);
                  if (!actions || actions.length === 0) {
                      throw new Error(`Action not found: ${toolName}`);
                  }
                  const actionId = actions[0].id;

                  const result = await runtime.executeAction(actionId, inputArgs);

                  toolOutputs.push({
                      tool_call_id: toolCall.id,
                      role: 'tool',
                      name: toolName,
                      content: JSON.stringify(result)
                  });

                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `Action confirmed.`
                  }]);
              } catch (e: any) {
                  console.error(`Tool Execution Failed: ${e.message}`);
                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `Error: ${e.message}`
                  }]);
              }
          }
      } else if (data.choices?.[0]?.message?.content) {
          setMessages(prev => [...prev, { role: 'assistant', content: data.choices[0].message.content }]);
      } else {
          setMessages(prev => [...prev, { role: 'assistant', content: "No response received." }]);
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Communication Error." }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          "fixed bottom-8 right-8 z-50 w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300",
          "bg-[#e0e5ec] text-zinc-600 shadow-[6px_6px_12px_rgb(163,177,198,0.6),-6px_-6px_12px_rgba(255,255,255,0.5)] border border-white/40",
          isOpen ? "shadow-[inset_4px_4px_8px_rgb(163,177,198,0.6),inset_-4px_-4px_8px_rgba(255,255,255,0.8)] text-blue-500" : "hover:text-blue-500"
        )}
      >
        {isOpen ? <X size={24} /> : <Bot size={28} strokeWidth={1.5} />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            className="fixed bottom-28 right-8 z-50 w-96 h-[600px] flex flex-col overflow-hidden"
          >
            {/* Device Casing */}
            <div className="absolute inset-0 bg-[#e0e5ec] rounded-[2rem] shadow-[12px_12px_24px_rgb(163,177,198,0.6),-12px_-12px_24px_rgba(255,255,255,0.5)] border border-white/40 z-0 pointer-events-none" />

            {/* Screen Bezel (Inset) */}
            <div className="absolute inset-4 bg-[#ced6e0] rounded-[1.5rem] shadow-[inset_4px_4px_8px_rgb(163,177,198,0.6),inset_-4px_-4px_8px_rgba(255,255,255,0.8)] z-0 pointer-events-none" />

            {/* Screen Glass */}
            <div className="absolute inset-[1.25rem] bg-zinc-900 rounded-2xl overflow-hidden flex flex-col z-10 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">

                {/* Header */}
                <div className="h-12 bg-zinc-800/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_#3b82f6]" />
                        <span className="text-xs font-mono font-bold text-blue-400 tracking-wider">AI ASSISTANT</span>
                    </div>
                    <div className="flex gap-1">
                        <div className="w-1 h-1 rounded-full bg-zinc-600" />
                        <div className="w-1 h-1 rounded-full bg-zinc-600" />
                        <div className="w-1 h-1 rounded-full bg-zinc-600" />
                    </div>
                </div>

                {/* Messages Area */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                    {messages.map((msg, i) => (
                        <div key={i} className={clsx(
                            "flex flex-col max-w-[90%] gap-1",
                            msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                        )}>
                            <div className={clsx(
                                "p-3 text-xs leading-relaxed font-mono shadow-lg backdrop-blur-sm border",
                                msg.role === 'user'
                                    ? "bg-blue-500/20 text-blue-200 border-blue-500/30 rounded-t-xl rounded-bl-xl"
                                    : "bg-zinc-800/80 text-zinc-300 border-white/10 rounded-t-xl rounded-br-xl"
                            )}>
                                {msg.content}
                            </div>
                        </div>
                    ))}

                    {isThinking && (
                        <div className="mr-auto flex items-center gap-2 text-zinc-500 text-[10px] font-mono p-2 uppercase tracking-widest animate-pulse">
                            <Loader2 className="animate-spin" size={12} />
                            Processing...
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-3 bg-zinc-800/50 border-t border-white/5 backdrop-blur-md">
                    <div className="relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder="Type command..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-4 pr-10 text-xs text-white font-mono focus:outline-none focus:border-blue-500/50 placeholder:text-zinc-600 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.5)]"
                        />
                        <button
                            onClick={sendMessage}
                            disabled={!input.trim() || isThinking}
                            className="absolute right-2 top-2 p-1.5 rounded-lg text-blue-500 hover:text-blue-400 disabled:opacity-30 transition-colors"
                        >
                            <Send size={14} />
                        </button>
                    </div>
                </div>

                {/* Scanlines Overlay */}
                <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay" />
                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-20 bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
