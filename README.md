# ArkJS

ArkJS bridges your React UI components with AI tools through compile-time extraction and runtime orchestration. It allows you to define "Actions" directly inside your React components using `useAction`, which are then automatically exposed to AI agents (like ChatGPT) as callable tools.

## Key Features

1.  **Compile-Time Extraction**: A Next.js/Webpack plugin automatically scans your code for `useAction` hooks and extracts metadata (descriptions, schemas, prompts) into a manifest file (`.arkjs/tools.json`).
2.  **Runtime Orchestration**: The `ArkJSRuntime` manages the registration of actions and their execution within the React component lifecycle.
3.  **Server-Side Validation Gate**: While actions execute on the client (updating UI state), they are first authorized via a server-side API endpoint (`/api/arkjs/execute`) to ensure security and auditability.
4.  **AI Integration**: A built-in `ActionChat` component demonstrates how to connect an LLM (OpenAI) to your UI tools, enabling natural language control of your application.

## Project Structure

This is a monorepo managed by Turborepo and pnpm:

*   `packages/core`: Core library containing `useAction` hook, types, and context.
*   `packages/runtime`: Runtime implementation for managing actions and state.
*   `packages/compiler`: Webpack plugin and AST extractor using `ts-morph`.
*   `examples/web`: A Next.js application demonstrating the system with a Video Editor component.

## Getting Started

### Prerequisites

*   Node.js >= 18
*   pnpm (v9 recommended)
*   OpenAI API Key (for the chat demo)

### Installation

1.  Clone the repository.
2.  Install dependencies:

```bash
pnpm install
```

3.  Build all packages:

```bash
pnpm build
```

4.  Set up environment variables for the example app:

```bash
# examples/web/.env.local
OPENAI_API_KEY=your_openai_api_key_here
```

5.  Run the example app:

```bash
cd examples/web
pnpm dev
```

Visit `http://localhost:3000` to see the demo.

## How to Use

### 1. Define an Action

In your React component, import `useAction` and define a tool:

```tsx
import { useAction } from '@arkjs/core';
import { z } from 'zod';

export function MyComponent() {
  /**
   * @action myTool
   * @description A description for the AI
   */
  const myTool = useAction({
    name: 'myTool', // Explicit name helps matching
    schema: z.object({
      param: z.string()
    }),
    execute: async ({ param }) => {
      console.log('Executing with', param);
      // Update state here
      return { success: true };
    }
  }, 'MyComponent'); // Pass component name context

  return <button onClick={() => myTool({ param: 'test' })}>Click Me</button>;
}
```

### 2. Configure the Compiler

In your `next.config.mjs`:

```js
import { arkjsNext } from '@arkjs/compiler';

export default arkjsNext({
  // Your Next.js config
});
```

### 3. Connect the Chat

Use the provided `ActionChat` component (or build your own) that calls your backend API. The backend API should:

1.  Load `.arkjs/tools.json`.
2.  Pass the tools to the LLM (e.g., OpenAI `tools` array).
3.  Return the tool call to the client.

### 4. Execute (Client-Side)

The client receives the tool call, authorizes it via your API (`/api/arkjs/execute`), and then executes it using `runtime.executeAction()`.

## Architecture Flow

1.  **User**: "Trim the clip to 5 seconds."
2.  **Client**: Sends message to `/api/chat`.
3.  **Server**: Calls LLM with tool definitions from manifest.
4.  **LLM**: Returns "Call `VideoEditor.trimClip` with `{ end: 5 }`".
5.  **Client**: Receives tool call.
6.  **Client**: POST `/api/arkjs/execute` (Authorization/Audit).
7.  **Server**: Approves request (returns 200).
8.  **Client**: Calls `runtime.executeAction(...)`.
9.  **Runtime**: Finds the `VideoEditor` component instance and invokes the `execute` function.
10. **UI**: Updates to reflect the new state.

## How to Improve

*   **Schema Serialization**: Currently, the compiler extracts basic metadata. Integrating `zod-to-json-schema` in the extractor would allow for fully automated JSON Schema generation for the LLM.
*   **Action Discovery**: Improve the runtime registry to handle multiple instances of the same component (e.g., "Trim the *second* video editor").
*   **Security**: Implement real authentication and granular permissions in the `/api/arkjs/execute` endpoint.
*   **Vector Search**: For large apps with hundreds of tools, use semantic search to retrieve only relevant tools for the LLM context window.

## License

MIT
