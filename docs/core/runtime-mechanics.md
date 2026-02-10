# Runtime Mechanics

The `@arkjs/runtime` package is the engine that powers your AI-enabled UI. It manages the lifecycle of actions, handles execution requests from the AI, and coordinates state updates.

## 1. The Runtime Instance

At the heart of the system is the `ArkJSRuntime` class. It acts as a central registry and event bus.

*   **Registry**: Keeps track of all currently mounted components and their actions.
*   **Event Bus**: Emits events for toasts, confirmations, and errors.
*   **State Store**: Maintains a map of component state (if using `ctx.setState`).

The `ArkRuntimeProvider` ensures there is a single instance of this runtime available throughout your component tree.

## 2. Action Registration

When a component using `useAction` mounts, it registers itself with the runtime.

```typescript
// internal logic simplified
runtime.register({
  componentId: 'unique_react_id',
  name: 'updateTitle',
  execute: (input) => { ... } // Closure with access to component state
});
```

The runtime generates a unique ID for this instance (e.g., `CardComponent.x8s9d`). This is critical because **multiple instances** of the same component can exist on the screen. The AI needs to know *which specific card* to update.

### Semantic Indexing

To support natural language requests like "Update the card", the runtime also maintains an index mapping tool names (from the manifest) to active instances.

`CardDesigner.updateContent` -> `[instance_1, instance_2]`

When the AI calls a tool by name, the runtime can resolve it to the correct instance(s).

## 3. Execution Flow

When an LLM decides to call a tool, the request flows through the runtime:

1.  **Lookup**: The runtime finds the registered action by ID.
2.  **Validation**: The input arguments are validated against the Zod schema defined in `useAction`. This happens *before* your code runs, catching invalid AI outputs early.
3.  **Context Injection**: The runtime creates an `ActionContext` containing utilities like `showToast` and `requestConfirmation`.
4.  **Execution**: The registered `execute` function is called.
    *   Crucially, this function runs in the **closure of the React component**. This means it can access `useState` setters, `useContext` values, and other hooks.
5.  **Result**: The return value is sent back to the AI.

## 4. The Event Loop

The runtime uses a lightweight pub/sub system to communicate with the UI.

*   **Toasts**: When `ctx.showToast` is called, an event is emitted. The `ArkRuntimeProvider` listens for this and displays the message.
*   **Confirmations**: `ctx.requestConfirmation` pauses execution until the user approves via a dialog (handled by the provider).

This decoupled architecture allows ArkJS to work with any UI library or framework, as long as the provider is set up correctly.
