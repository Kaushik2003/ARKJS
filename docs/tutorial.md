# Tutorial: Building a Smart Card Designer

This guide walks you through building the example app included in this repo.

## 1. Setup

Start by wrapping your root layout with the provider:

```tsx
// src/app/providers.tsx
export function Providers({ children }) {
  return <ArkRuntimeProvider>{children}</ArkRuntimeProvider>;
}
```

## 2. Define the Component

Create `CardDesigner.tsx`. The goal is to have a card where the text and style can be updated by AI.

```tsx
export function CardDesigner() {
  const [state, setState] = useState({ title: 'Hi', color: 'blue' });

  // Define the tool
  useAction({
    name: 'updateCard',
    schema: z.object({
      title: z.string(),
      color: z.string()
    }),
    execute: async (input) => {
      setState(input);
      return { success: true };
    }
  }, 'CardDesigner');

  return <div style={{ color: state.color }}>{state.title}</div>;
}
```

## 3. Create the API Route

You need a server route to handle the chat request.

```typescript
// app/api/chat/route.ts
export async function POST(req) {
  // 1. Load tools from .arkjs/tools.json
  // 2. Initialize OpenAIProvider
  // 3. Call provider.chat()
  // 4. Return the response
}
```

## 4. Run it

When you run `pnpm dev`, the compiler will see `updateCard` and add it to `tools.json`.
When you ask "Change the card to red and say Hello", the AI will call `CardDesigner.updateCard` with `{ title: 'Hello', color: 'red' }`.
