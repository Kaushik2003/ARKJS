'use client';

import { useArkRuntime } from '@arkjs/core';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, Sparkles, ShoppingCart, Tag, ExternalLink, MessageSquare } from 'lucide-react';
import clsx from 'clsx';
import { useCommerce } from '@/lib/store';

interface Message {
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  tool_call_id?: string;
  name?: string;
}

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Runtime integration
  const runtime = useArkRuntime();

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  // Runtime listeners for visual feedback
  useEffect(() => {
    const unsubStart = runtime.subscribe((event) => {
        console.log('[Runtime Event]', event);
        if (event.type === 'tool:start') setIsThinking(true);
        if (event.type === 'tool:end' || event.type === 'error') setIsThinking(false);
    });
    return () => { unsubStart(); };
  }, [runtime]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    // 1. Get the current application state from the runtime
    let systemContext = '';
    try {
        const globalContext = await runtime.getGlobalContext();
        if (globalContext) {
            systemContext = `Current Application State:\n${JSON.stringify(globalContext, null, 2)}`;
        }
    } catch (e) {
        console.warn('Failed to get runtime context:', e);
    }

    // 2. Construct messages payload
    // We prepend the context as a system message or append it to the last user message invisibly
    const userMsg: Message = { role: 'user', content: input };

    // Check if we already have a system message, if not add one with context
    let messagesPayload = [...messages];
    if (systemContext) {
        // Find existing system message or create new one
        const sysIndex = messagesPayload.findIndex(m => m.role === 'system');
        if (sysIndex >= 0) {
            messagesPayload[sysIndex] = { role: 'system', content: `You are a helpful commerce assistant.\n${systemContext}` };
        } else {
            messagesPayload = [{ role: 'system', content: `You are a helpful commerce assistant.\n${systemContext}` }, ...messagesPayload];
        }
    }

    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInput('');
    setIsThinking(true);

    try {
      console.log('Sending message to /api/chat:', [...messagesPayload, userMsg]);
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messagesPayload, userMsg] }),
      });

      if (!response.ok) {
        throw new Error(`Failed to send message: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Received response:', data);

      if (data.error) {
          throw new Error(data.error);
      }

      if (data.choices?.[0]?.message?.tool_calls) {
          const toolCalls = data.choices[0].message.tool_calls;

          for (const toolCall of toolCalls) {
              const { name, arguments: args } = toolCall.function;
              const toolName = name; // e.g. CommerceActions_addToCart

              console.log('Processing tool call:', toolName, args);

              try {
                  const inputArgs = JSON.parse(args);

                  // Show "Running command..." feedback
                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `Running: ${toolName.replace('CommerceActions_', '').replace(/_/g, ' ')}...`
                  }]);

                  // Resolve action ID from tool name
                  const actions = runtime.getActionsByToolName(toolName);
                  console.log('Resolved actions:', actions);

                  if (!actions || actions.length === 0) {
                      throw new Error(`Action not found: ${toolName}. ensure the component is mounted.`);
                  }
                  const actionId = actions[0].id;

                  const result = await runtime.executeAction(actionId, inputArgs);
                  console.log('Action result:', result);

                  // Add tool output to history (invisible or summarized)
                  // For this demo, we'll just acknowledge success
                  const resultMsg = result.message || JSON.stringify(result);

                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `✅ ${resultMsg}`
                  }]);

              } catch (e: any) {
                  console.error(`Tool Execution Failed:`, e);
                  setMessages(prev => [...prev, {
                      role: 'assistant',
                      content: `❌ Error: ${e.message}`
                  }]);
              }
          }
      } else if (data.choices?.[0]?.message?.content) {
          setMessages(prev => [...prev, { role: 'assistant', content: data.choices[0].message.content }]);
      } else {
          console.warn('No content or tool calls in response');
      }

    } catch (error: any) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: `Communication Error: ${error.message}` }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-[15vh]"
          >
            {/* Modal */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#1e2329] rounded-xl shadow-2xl border border-white/10 overflow-hidden flex flex-col max-h-[60vh]"
            >
              {/* Input Header */}
              <div className="flex items-center gap-3 p-4 border-b border-white/10 bg-[#252a31]">
                <Sparkles className="w-5 h-5 text-amazon-accent animate-pulse" />
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask Ark to find products, add to cart, or apply coupons..."
                  className="flex-1 bg-transparent text-white placeholder-gray-400 focus:outline-none text-lg"
                />
                <div className="flex items-center gap-2">
                    {isThinking && <Loader2 className="w-5 h-5 text-white/50 animate-spin" />}
                    <span className="text-xs text-gray-500 font-mono border border-gray-600 rounded px-1.5 py-0.5 cursor-pointer hover:bg-white/10" onClick={onClose}>Esc</span>
                </div>
              </div>

              {/* Chat History */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#1e2329]">
                {messages.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p className="mb-2">Try commands like:</p>
                    <div className="flex flex-wrap justify-center gap-2">
                        <span className="px-3 py-1 bg-white/5 rounded-full text-sm hover:bg-white/10 cursor-pointer" onClick={() => setInput("Find running shoes under $50")}>"Find running shoes"</span>
                        <span className="px-3 py-1 bg-white/5 rounded-full text-sm hover:bg-white/10 cursor-pointer" onClick={() => setInput("Add 2 echo dots to cart")}>"Add 2 Echo Dots"</span>
                        <span className="px-3 py-1 bg-white/5 rounded-full text-sm hover:bg-white/10 cursor-pointer" onClick={() => setInput("Do you have any coupons?")}>"Apply coupon"</span>
                    </div>
                  </div>
                )}

                {messages.map((msg, i) => (
                  <div key={i} className={clsx(
                    "flex gap-3 text-sm p-3 rounded-lg",
                    msg.role === 'user' ? "bg-white/5 text-gray-200" : "bg-amazon-blue/20 border border-amazon-blue/30 text-white"
                  )}>
                    <div className="mt-0.5">
                        {msg.role === 'user' ? <div className="w-6 h-6 rounded bg-gray-600 flex items-center justify-center text-xs">U</div>
                        : <div className="w-6 h-6 rounded bg-amazon-accent flex items-center justify-center text-amazon font-bold text-xs">AI</div>}
                    </div>
                    <div className="flex-1 whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="bg-[#191d22] px-4 py-2 text-xs text-gray-500 flex justify-between items-center border-t border-white/5">
                <span>ArkJS Commerce Demo</span>
                <span className="flex items-center gap-1"><ExternalLink size={10} /> Powered by ArkJS & OpenAI</span>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
