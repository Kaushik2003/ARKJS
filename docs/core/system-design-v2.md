# System Design: Context Providers and Tool Scopes

## Motivation

For complex applications like an online video editor, raw state dumps (`useArkState`) are insufficient for providing AI context.
1.  **Too Much Noise:** A video editor state might include thousands of coordinates, keyframes, and assets. The AI only needs a high-level summary (e.g., "Clip A overlaps Clip B").
2.  **Too Many Tools:** Exposing hundreds of specialized tools (e.g., color grading, audio mixing) simultaneously overwhelms the LLM and increases costs.
3.  **State Decoupling:** Components should be able to *compute* a clean, semantic representation for the AI without polluting their internal React state.

## 1. Context Providers (`useArkContext`)

**Concept:** Allow components to register a function that returns a semantic summary of their state. This function is executed by the runtime when constructing the LLM prompt.

**API:**
```typescript
function useArkContext<T>(
  key: string,
  provider: () => T,
  deps: any[]
): void
```

**Mechanism:**
*   The hook registers a `provider` function with the `ArkJSRuntime` under a unique `key` (e.g., 'Timeline', 'ProjectSettings').
*   When `runtime.getGlobalContext()` is called, it iterates through all registered providers and executes them.
*   **Result:** The LLM receives a structured object: `{ Timeline: { ... }, ProjectSettings: { ... } }`.
*   **Benefits:**
    *   **Computation on Demand:** The summary is only computed when the AI needs it, not on every render.
    *   **Isolation:** Internal state logic stays separate from AI context logic.

## 2. Tool Scopes (`scopes`)

**Concept:** Tag tools with semantic labels (e.g., 'timeline', 'export', 'color') to allow dynamic filtering.

**API:**
```typescript
useAction(fn, {
  name: 'splitClip',
  scopes: ['timeline', 'editing']
});
```

**Runtime Changes:**
*   `ArkJSRuntime` maintains a map: `scopeIndex: Map<string, Set<ActionId>>`.
*   New method: `getActionsByScope(scope: string): RegisteredAction[]`.
*   Updated `getGlobalContext(activeScopes?: string[])`:
    *   If `activeScopes` is provided, filters the returned tools list.
    *   Also filters the context providers if they are tagged with scopes (future optimization).

## 3. Data Flow

1.  **User Message:** "Make the intro louder."
2.  **Agent Logic:**
    *   Determines intent -> "Audio Editing".
    *   Sets active scope -> `['audio']`.
3.  **Context Building:**
    *   Calls `runtime.getGlobalContext(['audio'])`.
    *   Runtime executes `AudioMixerContext` provider.
    *   Runtime filters tools to only those with `scopes: ['audio']` (e.g., `setVolume`, `muteTrack`).
4.  **LLM Input:**
    *   System Prompt: "You are editing audio. Context: { AudioMixer: { tracks: [...] } }"
    *   Tools: `[setVolume, muteTrack]` (Compact list).
5.  **Execution:** Agent calls `setVolume`.

## Implementation Strategy

1.  **Core Types:** Update `ActionConfig` to include `scopes`.
2.  **Runtime:** Add `registerContext` and `scopeIndex`.
3.  **Hooks:** Implement `useArkContext`. Update `useAction`.
4.  **Compiler:** enhance `Extractor` to parse `scopes` array from AST.
