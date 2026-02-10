# Integration Guide

This guide walks you through integrating ArkJS into your Next.js application.

## Prerequisites

*   Node.js 18+
*   Next.js 14+ (App Router)
*   React 18+

## 1. Installation

Install the core packages:

```bash
pnpm add @arkjs/core @arkjs/runtime @arkjs/compiler @arkjs/ai zod
```

## 2. Compiler Setup

ArkJS uses a Next.js/Webpack plugin to extract tool definitions at build time. Wrap your `next.config.mjs` with `arkjsNext`.

```javascript
// next.config.mjs
import { arkjsNext } from '@arkjs/compiler';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Your existing configuration
};

export default arkjsNext(nextConfig);
```

This plugin will scan your source code for `useAction` calls and generate a `.arkjs/tools.json` file.

## 3. Runtime Provider

Wrap your application root with the `ArkRuntimeProvider`. This context manages action registration and execution.

```tsx
// src/app/providers.tsx (or layout.tsx)
'use client';

import { ArkRuntimeProvider } from '@arkjs/runtime';

export function Providers({ children }: { children: React.ReactNode }) {
  // You can optionally pass a custom logger or user ID here
  return (
    <ArkRuntimeProvider>
      {children}
    </ArkRuntimeProvider>
  );
}
```

## 4. Basic Usage with `useAction`

The `useAction` hook is the primary way to expose component functionality to AI agents. It returns a trigger function and a state object.

### Example: A Counter Component

```tsx
import { useState } from 'react';
import { useAction } from '@arkjs/core';
import { z } from 'zod';

export function SmartCounter() {
  const [count, setCount] = useState(0);

  // Define the action
  const [increment, state] = useAction({
    name: 'incrementCounter',
    description: 'Increments the counter by a specific amount',
    schema: z.object({
      amount: z.number().describe('The amount to add')
    }),
    execute: async ({ amount }, ctx) => {
      setCount(c => c + amount);
      ctx.showToast(`Added ${amount}!`, 'success');
      return { newCount: count + amount };
    }
  }, 'SmartCounter');

  return (
    <div className="p-4 border rounded">
      <h2>Count: {count}</h2>
<<<<<<< HEAD
      <button
=======
      <button
>>>>>>> origin/main
        onClick={() => increment({ amount: 1 })}
        disabled={state.isPending}
      >
        {state.isPending ? 'Updating...' : 'Add 1'}
      </button>
      {state.error && <p className="text-red-500">{state.error.message}</p>}
    </div>
  );
}
```

## 5. Connecting to an LLM

To make these actions accessible to an AI, you need an API route that handles the chat completion request.

```typescript
// app/api/chat/route.ts
import { OpenAIProvider } from '@arkjs/ai';
import { ArkJSRuntime } from '@arkjs/runtime';
import toolsManifest from '@/../.arkjs/tools.json'; // Import the generated manifest

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Initialize the LLM provider
  const llm = new OpenAIProvider(process.env.OPENAI_API_KEY!);
<<<<<<< HEAD

=======

>>>>>>> origin/main
  // Call the LLM with the available tools
  const response = await llm.chat({
    messages,
    tools: toolsManifest.tools.map(t => ({
      type: 'function',
      function: {
        name: t.id, // Use the unique ID (e.g. SmartCounter.incrementCounter)
        description: t.description,
        parameters: t.schema
      }
    }))
  });

  return Response.json(response);
}
```

## Next Steps

*   Learn about **[React Patterns](./react-patterns.md)** for advanced state management.
*   Understand the **[Runtime Mechanics](../core/runtime-mechanics.md)**.
