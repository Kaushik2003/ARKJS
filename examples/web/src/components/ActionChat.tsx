'use client';

import { useState } from 'react';
import { useArkRuntime } from '@arkjs/core';

export function ActionChat() {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const runtime = useArkRuntime();

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userInput = input;
    const userMsg = { role: 'user' as const, content: userInput };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // 1. Call Chat API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.concat(userMsg).map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // 2. Handle Tool Calls
      if (data.tool_calls) {
        const toolNames = data.tool_calls.map((tc: any) => tc.function.name).join(', ');
        setMessages(prev => [...prev, { role: 'assistant', content: `Using tool: ${toolNames}...` }]);

        for (const toolCall of data.tool_calls) {
          const functionName = toolCall.function.name; // e.g. "VideoEditor_trimClip"
          const args = JSON.parse(toolCall.function.arguments);

          // OpenAI returns sanitized names (underscores).
          // Our Runtime index uses "Component.Action" (dots).
          // We need to try to map it back.
          // Simple heuristic: replace LAST underscore with dot?
          // Or regex replace all underscores?
          // Actually, our index uses "VideoEditor.trimClip". OpenAI sends "VideoEditor_trimClip".
          // Let's revert the sanitization.

          let lookupName = functionName.replace(/_/g, '.');

          // NOTE: If component name has underscores, this simple replace might fail.
          // Ideally we store the sanitized mapping in the runtime or manifest.
          // For this demo with "VideoEditor" and "trimClip", replaceAll is fine.

          // 3. Find and Execute Action in Runtime
          let runtimeActions = runtime.getActionsByToolName(lookupName);

          // Fallback: try finding by exact match if runtime updated to use underscores?
          if (runtimeActions.length === 0) {
              runtimeActions = runtime.getActionsByToolName(functionName);
          }

          if (runtimeActions && runtimeActions.length > 0) {
             const actionId = runtimeActions[0].id;
             try {
                // Execute locally
                const result = await runtime.executeAction(actionId, args);

                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: `Success! Executed ${lookupName}.`
                }]);
             } catch (e: any) {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    content: `Error executing ${lookupName}: ${e.message}`
                }]);
             }
          } else {
             setMessages(prev => [...prev, {
                role: 'assistant',
                content: `Could not find active component for ${functionName} (looked for ${lookupName}). Is it mounted?`
             }]);
          }
        }
      } else if (data.content) {
        // Normal text response
        setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "No response from AI." }]);
      }

    } catch (e: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${e.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-gray-800 text-white rounded-lg shadow-xl overflow-hidden border border-gray-700 flex flex-col max-h-[500px] z-50">
      <div className="bg-gray-900 p-3 border-b border-gray-700 font-bold flex justify-between items-center">
        <span>ArkJS Assistant</span>
        <span className={`text-xs ${isLoading ? 'text-green-400 animate-pulse' : 'text-gray-500'}`}>
          {isLoading ? 'Thinking...' : 'Ready'}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-800 h-64">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-2 rounded-lg text-sm ${
              msg.role === 'user'
                ? 'bg-blue-600 text-white rounded-br-none'
                : 'bg-gray-700 text-gray-200 rounded-bl-none'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="text-gray-500 text-center text-xs mt-10 italic">
            Try &quot;Trim the clip to 5 seconds&quot;
          </div>
        )}
      </div>
      <div className="p-3 bg-gray-900 border-t border-gray-700 flex gap-2">
        <input
          className="flex-1 bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 placeholder-gray-500"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !isLoading && handleSend()}
          placeholder="Ask me to edit..."
          disabled={isLoading}
        />
        <button
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSend}
          disabled={isLoading}
        >
          Send
        </button>
      </div>
    </div>
  );
}
