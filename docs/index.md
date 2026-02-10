# ArkJS Documentation

ArkJS is a comprehensive framework designed to bridge your React UI components with AI tools through compile-time extraction and runtime orchestration. This documentation covers everything from basic integration to deep architectural internals.

## Guides

*   **[Integration Guide](./guide/integration.md)**: Learn how to set up ArkJS in your Next.js application, configure the compiler, and wrap your app with the runtime provider.
*   **[React Patterns](./guide/react-patterns.md)**: Explore common patterns for using `useAction` in your components, managing UI state, and handling asynchronous operations.

## Core Concepts & Internals

*   **[Architecture Overview](./core/architecture.md)**: A high-level look at how ArkJS components interact.
*   **[Compiler Internals](./core/compiler-internals.md)**: A deep dive into how `@arkjs/compiler` uses `ts-morph` to statically analyze your code, extract Zod schemas, and generate the tool manifest.
*   **[Runtime Mechanics](./core/runtime-mechanics.md)**: Understand the inner workings of `@arkjs/runtime`, including the event loop, action registration, context injection, and execution flow.

## API Reference

*   **[API Reference](./api/reference.md)**: detailed documentation for `@arkjs/core`, `@arkjs/runtime`, and `@arkjs/ai` exports.

## Tutorials

*   **[Tutorial: Building a Smart Card Designer](./tutorial.md)**: Step-by-step guide to building an interactive AI-powered component.
