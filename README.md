# ArkJS

ArkJS bridges your React UI components with AI tools through compile-time extraction and runtime orchestration.

## Features

*   **@arkjs/core**: Hooks and types for defining UI actions.
*   **@arkjs/runtime**: Orchestration layer managing tool registration and execution.
*   **@arkjs/compiler**: Next.js/Webpack plugin for extracting tool metadata.
*   **@arkjs/ai**: LLM-agnostic interface for chat providers (OpenAI, etc).

## Key Architecture

1.  **Client-Side Execution**: Tools execute in the browser to update UI state directly.
2.  **Server-Side Validation**: All tool calls are gated by an RPC endpoint (`/api/arkjs/execute`) for authorization and logging.
3.  **LLM Agnostic**: The system uses a generic `LLMProvider` interface, allowing you to swap between OpenAI, Anthropic, or local models easily.

## Production Guide

### Schema Management

Currently, ArkJS extracts metadata (descriptions, prompts) automatically but requires manual JSON Schema definitions for complex tool parameters due to static analysis limitations.

In production, define your schemas in a centralized registry (e.g., `src/arkjs/schema.ts`) and map them to your tool names.

### Security

The `/api/arkjs/execute` endpoint is your security gate. In a real app, you must:
1.  Validate the user session.
2.  Check permissions for the specific `toolName`.
3.  Validate `input` against a Zod schema (re-importing the same Zod schema used in the client component is recommended if possible, or using the shared registry).

### AI Providers

ArkJS supports pluggable AI providers. Configure your provider in the backend API route:

```typescript
import { OpenAIProvider, AnthropicProvider } from '@arkjs/ai';

const provider = process.env.AI_PROVIDER === 'anthropic'
  ? new AnthropicProvider(key)
  : new OpenAIProvider(key);
```

## Getting Started

1.  **Install**: `pnpm install`
2.  **Build**: `pnpm build`
3.  **Run Example**: `cd examples/web && pnpm dev`

## License

MIT
