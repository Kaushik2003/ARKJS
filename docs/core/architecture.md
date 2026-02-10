# Architecture Overview

ArkJS is designed to bridge the gap between static code analysis (Tool Definition) and dynamic runtime execution (UI State Management).

## High Level Flow

```mermaid
graph TD
    A[Developer] -->|Writes| B[React Component]
    B -->|Defines| C[useAction]

    subgraph Build Time
    D[Compiler Plugin] -->|Scans| B
    D -->|Extracts Schema| E[tools.json]
    end

    subgraph Runtime
    F[Browser] -->|Registers| G[ArkJS Runtime]
    H[User] -->|Chats| I[Chat Interface]
    I -->|Sends Msg| J[Server API]
    end

    subgraph AI Processing
    J -->|Reads| E
    J -->|Calls| K[LLM Provider]
    K -->|Returns| L[Tool Call]
    end

    L -->|Response| I
    I -->|Executes| G
    G -->|Updates| B
```

## Core Components

1.  **Compiler (`@arkjs/compiler`)**:
    *   Runs during `next build` or `next dev`.
    *   Uses `ts-morph` to build an AST of your source code.
    *   Finds `useAction` calls and parses the Zod schema definitions.
    *   Generates `.arkjs/tools.json` which serves as the "contract" for the AI.
    *   **[Read the Deep Dive](./compiler-internals.md)**

2.  **Runtime (`@arkjs/runtime`)**:
    *   A React Context provider that acts as a central registry.
    *   Components register themselves when they mount.
    *   This allows the AI to "see" only what is currently on the screen.
    *   Handles execution flow, error catching, and logging.
    *   **[Read the Deep Dive](./runtime-mechanics.md)**

3.  **AI Layer (`@arkjs/ai`)**:
    *   Provides a standard interface (`LLMProvider`) to switch between OpenAI, Anthropic, etc.
    *   Standardizes the chat request/response format.

4.  **Core (`@arkjs/core`)**:
    *   Contains the `useAction` hook.
    *   Returns a tuple `[trigger, state]` (like React Query) to make building UIs easy.
