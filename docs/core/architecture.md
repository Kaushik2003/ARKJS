# Architecture Overview

ArkJS is designed to bridge the gap between static code analysis (Tool Definition) and dynamic runtime execution (UI State Management).

## High Level Flow

```mermaid
graph TD
    A[Developer] -->|Writes| B[React Component]
    B -->|Defines| C[useAction]

    subgraph Build Time
    D[Compiler Plugin] -->|Watches| B
    D -->|Incremental Scan| E[tools.json]
    end

    subgraph Runtime
    F[Browser] -->|Registers| G[ArkJS Runtime]
    B -->|Syncs| H[useArkState]
    H -->|Updates| G
    I[User] -->|Chats| J[Chat Interface]
    J -->|Sends Msg| K[Server API]
    end

    subgraph AI Processing
    K -->|Reads| E
    K -->|Calls| L[LLM Provider]
    L -->|Returns| M[Tool Call]
    end

    M -->|Response| J
    J -->|Executes| G
    G -->|Updates| B
```

## Core Components

1.  **Compiler (`@arkjs/compiler`)**:
    *   Runs during `next build` or `next dev`.
    *   Uses `ts-morph` to build an AST of your source code.
    *   Supports **Incremental Compilation**: Only re-scans changed files during development for fast HMR.
    *   Extracts complex Zod schemas (objects, arrays, enums, literals) and generates `.arkjs/tools.json`.
    *   **[Read the Deep Dive](./compiler-internals.md)**

2.  **Runtime (`@arkjs/runtime`)**:
    *   A React Context provider that acts as a central registry.
    *   Components register actions via `useAction` and state via `useArkState`.
    *   This allows the AI to "see" only what is currently on the screen.
    *   Handles execution flow, error catching, and logging.
    *   **[Read the Deep Dive](./runtime-mechanics.md)**

3.  **AI Layer (`@arkjs/ai`)**:
    *   Provides a standard interface (`LLMProvider`) to switch between OpenAI, Anthropic, etc.
    *   Standardizes the chat request/response format.

4.  **Core (`@arkjs/core`)**:
    *   Contains the `useAction` hook (Streamlined V2 API).
    *   Contains the `useArkState` hook for state synchronization.
