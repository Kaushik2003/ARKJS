# API Reference

## @arkjs/core

### `useAction`

Registers a tool with the runtime and returns a trigger function and state object.

```typescript
function useAction<TInput, TOutput>(
  config: ActionConfig<TInput, TOutput>,
  componentName?: string
): [(input: TInput) => Promise<TOutput>, UseActionResult<TOutput>]
```

*   **`config`**: The configuration object (see below).
*   **`componentName`** (optional): Overrides the component name for tool identification.

### `ActionConfig`

Configuration object for `useAction`.

```typescript
interface ActionConfig<TInput, TOutput> {
  name: string;
  schema: z.ZodType<TInput>;
  execute: (input: TInput, ctx: ActionContext) => Promise<TOutput>;
  description?: string;
  examplePrompts?: string[];
  requiresConfirmation?: boolean;
}
```

### `ActionContext`

Context object passed to the `execute` function.

```typescript
interface ActionContext {
  showToast(message: string, type: 'success' | 'error' | 'info'): void;
  requestConfirmation(message: string): Promise<boolean>;
  logger: Logger;
  // ... runtime internals
}
```

## @arkjs/runtime

### `ArkRuntimeProvider`

The React Context provider that initializes the runtime.

```typescript
function ArkRuntimeProvider({
  children,
  userId,
  logger
}: {
  children: ReactNode;
  userId?: string;
  logger?: Logger;
}): JSX.Element
```

### `ArkJSRuntime`

The core class managing state and execution. Usually accessed internally, but can be instantiated manually for testing.

```typescript
class ArkJSRuntime {
  register(action: Omit<RegisteredAction, 'id'>): string;
  unregister(actionId: string): void;
  executeAction(actionId: string, input: any): Promise<any>;
  // ...
}
```

## @arkjs/ai

### `LLMProvider`

Interface for implementing custom LLM providers.

```typescript
interface LLMProvider {
  chat(request: ChatRequest): Promise<ChatResponse>;
}
```

### `OpenAIProvider`

A pre-built provider for OpenAI's Chat Completion API.

```typescript
class OpenAIProvider implements LLMProvider {
  constructor(apiKey: string, model?: string);
  chat(request: ChatRequest): Promise<ChatResponse>;
}
```

## @arkjs/compiler

### `arkjsNext`

Next.js plugin for automatic tool extraction.

```typescript
function arkjsNext(nextConfig: NextConfig): NextConfig;
```

Wraps your Next.js configuration to enable the compiler plugin.
