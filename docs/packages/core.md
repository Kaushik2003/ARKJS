# @arkjs/core

The core library contains the primitives for defining actions in your React components.

## `useAction`

The primary hook for registering a tool.

### Signature

```typescript
function useAction<TInput, TOutput>(
  config: ActionConfig<TInput, TOutput>,
  componentName?: string
): [
  (input: TInput) => Promise<TOutput>, // Trigger function
  UseActionResult<TOutput>             // State object
]
```

### Configuration

*   `name` (string): The name of the tool (e.g. 'updateTitle'). Critical for identifying the tool in the manifest.
*   `schema` (ZodSchema): The validation schema for the input.
*   `description` (string): Helpful text for the AI to understand what the tool does.
*   `execute` (function): The async function that performs the logic. Receives `input` and `context`.

### Context

The `execute` function receives a context object with:

*   `showToast(msg, type)`: To display UI feedback.
*   `requestConfirmation(msg)`: To ask the user for permission.
*   `logger`: To log debug info.

## Example

```tsx
const [updateTitle, state] = useAction({
  name: 'updateTitle',
  schema: z.object({ title: z.string() }),
  description: 'Updates the card title',
  execute: async ({ title }, ctx) => {
    setTitle(title);
    ctx.showToast('Title updated', 'success');
    return { success: true };
  }
}, 'CardComponent');
```
