# @arkjs/runtime

The runtime orchestrates the execution of tools.

## ArkJSRuntime

The main class that manages the registry.

### Key Methods

*   `register(action)`: Adds an action to the registry. Returns an ID.
*   `executeAction(id, input)`: Finds the action by ID, validates the input against its Zod schema, and runs the execution logic.
*   `getActionsByToolName(name)`: Finds all active instances of a tool.

### Security Model

The runtime is designed to run in the **client (browser)**. This means:

1.  **State Access**: It has direct access to React state setters via closures.
2.  **Validation**: It performs *runtime* validation using Zod before execution.
3.  **Gating**: In a production setup, the `executeAction` call should only be made *after* a server-side authorization check (RPC).

## Provider

Wrap your app in `<ArkRuntimeProvider>` to enable the system.

```tsx
<ArkRuntimeProvider>
  <App />
</ArkRuntimeProvider>
```
