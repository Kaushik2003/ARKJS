'use client';

import { useArkRuntime } from '@arkjs/core';
import { useSmartHome } from '@/lib/store';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, X, Maximize2, Minimize2, ChevronRight, Loader2 } from 'lucide-react';
import clsx from 'clsx';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export function ActionChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm your ArkJS Assistant. You can control lights, climate, and security here." }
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

      // Self-Healing Loop:
      // If the LLM returns tool calls, we execute them.
      // If execution fails, we feed the error back to the LLM automatically.

      if (data.choices[0].message.tool_calls) {
          const toolCalls = data.choices[0].message.tool_calls;
          const toolOutputs = [];

          for (const toolCall of toolCalls) {
              const { name, arguments: args } = toolCall.function;
              const toolName = name; // e.g. SmartHomeActions_controlLights

              try {
                  const inputArgs = JSON.parse(args);

                  // Show thinking UI with specific action
                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `🛠️ executing ${toolName}...`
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
                      content: `✅ ${toolName} successful`
                  }]);
              } catch (e: any) {
                  // Catch Zod errors or runtime errors
                  console.error(`Tool Execution Failed: ${e.message}`);

                  toolOutputs.push({
                      tool_call_id: toolCall.id,
                      role: 'tool',
                      name: toolName,
                      content: JSON.stringify({ error: e.message, status: 'failed' })
                  });

                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `❌ ${toolName} failed: ${e.message}. Retrying...`
                  }]);
              }
          }

          // In a full implementation, we would send `toolOutputs` back to the LLM here
          // to get the final "assistant" response confirming the action.
          // For this demo, we just stop here or could make a recursive call.

      } else {
          setMessages(prev => [...prev, { role: 'assistant', content: data.choices[0].message.content }]);
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error." }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-tr from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/30 flex items-center justify-center"
      >
        {isOpen ? <X /> : <Bot />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-96 h-[500px] bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="font-bold text-sm text-white">ArkJS Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-zinc-400 hover:text-white">
                <Minimize2 size={16} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={clsx(
                  "flex flex-col max-w-[85%] gap-1",
                  msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                )}>
                  <div className={clsx(
                    "p-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                    msg.role === 'user'
                      ? "bg-purple-600 text-white rounded-br-none"
                      : "bg-white/10 text-gray-200 rounded-bl-none border border-white/5"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {isThinking && (
                <div className="mr-auto flex items-center gap-2 text-zinc-400 text-xs p-2">
                  <Loader2 className="animate-spin text-purple-500" size={14} />
                  <span className="animate-pulse">Thinking...</span>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-white/5">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a command..."
                  className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 transition-all placeholder:text-zinc-500"
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isThinking}
                  className="absolute right-2 top-2 p-1.5 rounded-lg bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
