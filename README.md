# ArkJS

ArkJS bridges your React UI components with AI tools through compile-time extraction and runtime orchestration.

## Features

*   **@arkjs/core**: Hooks and types for defining UI actions.
*   **@arkjs/runtime**: Orchestration layer managing tool registration and execution.
*   **@arkjs/compiler**: Next.js/Webpack plugin for extracting tool metadata and Zod schemas.
*   **@arkjs/ai**: LLM-agnostic interface for chat providers (OpenAI, etc).

## Getting Started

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

Use the `useAction` hook in your React components. It returns a tuple `[trigger, state]` similar to `useMutation` in React Query.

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

### 4. Setup Backend API

Create an API route at `/api/chat` (or similar) to handle LLM requests using `@arkjs/ai`. The compiler automatically generates `.arkjs/tools.json` which you can feed into the provider.

### 5. Run the Project

Build the packages and run the example:

```bash
pnpm build
cd examples/web
pnpm dev
```

Visit `http://localhost:3000` to interact with the AI-enabled UI.

## Architecture

1.  **Compiler**: Scans code for `useAction`, extracts Zod schemas (using static AST analysis), and generates `.arkjs/tools.json`.
2.  **Runtime**: Registers actions at runtime.
3.  **Chat**: LLM uses the manifest to decide which tool to call.
4.  **Verification**: Tool calls are authorized via `/api/arkjs/execute` (RPC).
5.  **Execution**: Client runtime executes the action, updating UI state.

## License

MIT
