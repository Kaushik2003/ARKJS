# ArkJS: Let the AI do the grunt work across your screen!

ArkJS bridges your React UI components with AI tools through compile-time extraction and runtime orchestration.

> **[Read the Documentation](./docs/index.md)**

## Features

*   **@arkjs/core**: Hooks and types for defining UI actions.
*   **@arkjs/runtime**: Orchestration layer managing tool registration and execution.
*   **@arkjs/compiler**: Next.js/Webpack plugin for extracting tool metadata and Zod schemas with incremental build support.
*   **@arkjs/ai**: LLM-agnostic interface for chat providers (OpenAI, etc).

## Quick Start

### 1. Installation

Install dependencies in your monorepo or project:

```bash
pnpm install
```

### 2. Configuration

Wrap your `next.config.mjs` with the ArkJS compiler plugin to enable automatic tool extraction:

```javascript
import { arkjsNext } from '@arkjs/compiler';

export default arkjsNext({
  // Your Next.js config
});
```

### 3. Define Actions in UI

Use the `useAction` hook in your React components.

**New Streamlined Syntax:**

```tsx
import { useAction } from '@arkjs/core';
import { z } from 'zod';

export function CardDesigner() {
  // Implicit name 'updateContent' inferred from function
  const updateContent = useAction(async function updateContent({ title, message }) {
      // Logic here
      return { success: true };
  }, {
      description: 'Update the text content of the card',
      schema: { // Plain object schema support
          title: z.string().describe('The headline'),
          message: z.string().describe('The body text')
      }
  });

  return (
    <button onClick={() => updateContent({ title: 'Hello', message: 'World' })} disabled={updateContent.isPending}>
      {updateContent.isPending ? 'Updating...' : 'Update'}
    </button>
  );
}
```

**Classic Syntax:**

```tsx
import { useAction } from '@arkjs/core';
import { z } from 'zod';

export function CardDesigner() {
  const [updateContent, contentState] = useAction({
    name: 'updateContent',
    schema: z.object({
      title: z.string().describe('The headline'),
      message: z.string().describe('The body text')
    }),
    description: 'Update the text content of the card',
    execute: async ({ title, message }, ctx) => {
      // Update your state here
      return { success: true };
    }
  }, 'CardDesigner');

  return (
    <button disabled={contentState.isPending}>
      {contentState.isPending ? 'Updating...' : 'Ready'}
    </button>
  );
}
```

### 4. Sync State with AI

Use `useArkState` to automatically share component state with the AI context.

```tsx
import { useArkState } from '@arkjs/core';

export function Counter() {
    const [count, setCount] = useArkState(0, 'CounterComponent');
    // AI can now "see" the count value when executing tools for this component
}
```

### 5. Run the Project

Build the packages and run the example:

```bash
pnpm build
cd examples/web
pnpm dev
```

Visit `http://localhost:3000` to interact with the AI-enabled UI.

## Documentation

*   **[Integration Guide](./docs/guide/integration.md)**
*   **[React Patterns](./docs/guide/react-patterns.md)**
*   **[Architecture Overview](./docs/core/architecture.md)**
*   **[API Reference](./docs/api/reference.md)**

## License

MIT
