# API Reference

## @arkjs/core

### `useAction`

Registers a tool with the runtime and returns a "Hybrid Action" that is both a trigger function and a state object.

#### Streamlined Syntax (V2)

```typescript
function useAction<TInput, TOutput>(
  execute: (input: TInput, ctx: ActionContext) => Promise<TOutput>,
  options: ActionOptions
): HybridAction<TInput, TOutput>
```

*   **`execute`**: The function to run. The name of this function is automatically used as the action name if not provided in options.
*   **`options`**: Configuration object (schema, description, etc).

#### Classic Syntax (V1)

```typescript
function useAction<TInput, TOutput>(
  config: ActionConfig<TInput, TOutput>,
  componentName?: string
): HybridAction<TInput, TOutput> // Also supports array destructuring: [trigger, state]
```

### `useArkState`

Syncs a local React state variable with the global ArkJS runtime, allowing AI agents to access it.

```typescript
function useArkState<T>(
  initialState: T | (() => T),
  componentName?: string
): [T, Dispatch<SetStateAction<T>>]
```

*   **`initialState`**: Same as `useState`.
*   **`componentName`**: Optional string to group this state under a specific component namespace (e.g. 'Counter').

### `ActionConfig` / `ActionOptions`

Configuration object for `useAction`.

```typescript
interface ActionConfig<TInput, TOutput> {
  name?: string; // Optional if inferred from function name
  schema: z.ZodType<TInput> | Record<string, z.ZodType<any>>; // Supports Zod object or plain object literal
  execute: (input: TInput, ctx: ActionContext) => Promise<TOutput>;
  description?: string;
  examplePrompts?: string[];
  requiresConfirmation?: boolean;
}
```

### `HybridAction`

The return value of `useAction`. It is a callable function that also has state properties attached.

```typescript
type HybridAction<TInput, TOutput> =
  ((input: TInput) => Promise<TOutput>) &
  {
    data: TOutput | null;
    error: Error | null;
    isPending: boolean;
    isError: boolean;
    isSuccess: boolean;
  };
```

### `ActionContext`

Context object passed to the `execute` function.

```typescript
interface ActionContext {
  showToast(message: string, type: 'success' | 'error' | 'info'): void;
  requestConfirmation(message: string): Promise<boolean>;
  getState(): any;
  setState(updater: any): void;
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

## @arkjs/compiler

### `arkjsNext`

Next.js plugin for automatic tool extraction.

```typescript
function arkjsNext(nextConfig: NextConfig): NextConfig;
```

Wraps your Next.js configuration to enable the compiler plugin. Supports incremental compilation for fast hot-reloads.
