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

This plugin will scan your source code for `useAction` calls and generate a `.arkjs/tools.json` file. It supports incremental builds, so hot-reload (HMR) remains fast during development.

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

The `useAction` hook exposes component functionality to AI agents.

### Streamlined API (Recommended)

You can pass a named function and an options object. The schema can be a simple object literal (inferred as `z.object`).

```tsx
import { useAction } from '@arkjs/core';
import { z } from 'zod';

export function SmartCounter() {
  // 'increment' action name is inferred from function name
  const increment = useAction(async function increment({ amount }) {
      console.log('Adding', amount);
      return { newCount: amount };
  }, {
      description: 'Increments the counter',
      schema: { // Simple object syntax
          amount: z.number().describe('Amount to add')
      }
  });

  return (
    <button onClick={() => increment({ amount: 1 })} disabled={increment.isPending}>
      {increment.isPending ? 'Updating...' : 'Add 1'}
    </button>
  );
}
```

The returned `increment` object is a `HybridAction`:
- It is a callable function: `increment({ amount: 5 })`
- It contains state properties: `increment.isPending`, `increment.data`, `increment.error`

### Classic API

You can also use the tuple-based destructuring syntax, which is similar to `useMutation` in React Query.

```tsx
const [increment, state] = useAction({
  name: 'increment',
  schema: z.object({ amount: z.number() }),
  execute: async ({ amount }) => { ... }
});
```

## 5. Sharing State with `useArkState`

To let the AI "see" your component's local state (e.g., the current counter value), use `useArkState`.

```tsx
import { useArkState } from '@arkjs/core';

export function SmartCounter() {
  // Automatically syncs 'count' to the ArkJS Runtime
  const [count, setCount] = useArkState(0, 'SmartCounter');

  // Now, when the AI decides to call a tool, it receives the current state of 'SmartCounter'.
}
```

## 6. Connecting to an LLM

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

  // Call the LLM with the available tools
  const response = await llm.chat({
    messages,
    tools: toolsManifest.tools.map(t => ({
      type: 'function',
      function: {
        name: t.id, // Use the unique ID (e.g. SmartCounter.increment)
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
