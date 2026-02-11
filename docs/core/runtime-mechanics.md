# Runtime Mechanics

This document explains how `@arkjs/runtime` manages the execution flow, state synchronization, and context switching.

## The Event Loop

At its core, the ArkJS runtime is a React Context Provider combined with an event emitter.

1.  **Mounting**:
    *   When a component using `useAction` mounts, it calls `runtime.register()`.
    *   This generates a unique `actionId` (e.g., `ComponentID.randomString`).
    *   It also registers the component's name and any associated `useArkState` values.

2.  **State Sync**:
    *   The `useArkState` hook listens for local state changes.
    *   On change, it calls `runtime.setComponentState(componentId, newState)`.
    *   The runtime stores this in a `componentState` Map, keyed by `componentId`.
    *   This state is later aggregated into the `getGlobalContext()` payload sent to the AI.

3.  **Discovery**:
    *   When the AI wants to execute a tool (e.g. `Card.update`), it sends a request.
    *   The runtime uses an inverted index (`actionIndex: Map<ToolName, Set<ActionId>>`) to find all active instances of that tool.
    *   Why multiple instances? If you have a list of 10 Cards, there are 10 `Card.update` actions available.

4.  **Execution**:
    *   The runtime calls `action.execute(input, context)`.
    *   **Context Injection**: The `context` object provides:
        *   `getState()`: Access to the component's synced state.
        *   `setState()`: Ability to update that state.
        *   `showToast()`: Feedback to the user.
        *   `requestConfirmation()`: Blocking UI prompt.

## State Management

ArkJS uses a **Hybrid State Model**:

*   **Local UI State**: Managed by React (`useState`, `useReducer`) inside the component. This ensures fast, jank-free updates.
*   **Global Context**: Managed by ArkJS Runtime. This is a read-only snapshot (from the AI's perspective) of the UI.
*   **Synchronization**: `useArkState` bridges the gap. It keeps the global context fresh.

### Why not Redux/Zustand?

While you can use external state libraries, `useArkState` is designed specifically for **Component-Local State**. AI agents often interact with specific *instances* of UI elements (e.g., "Delete *this* item", "Edit *that* card").

By binding state to the component instance ID, we give the AI precise context about *which* element it is manipulating.

## Security & Authorization

*   **Server-Side Gating**: Although execution happens on the client, the initial tool call request goes through your Next.js API route (`/api/chat`).
*   **Auth Policy**: Actions can define an `authPolicy` metadata field. Your API route can check this against the user's session before forwarding the tool call to the client.
*   **Confirmation**: Actions can set `requiresConfirmation: true`. The runtime intercepts execution and prompts the user (via `window.confirm` or custom UI) before proceeding.
