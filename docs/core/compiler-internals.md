# Compiler Internals

This document details how `@arkjs/compiler` extracts metadata from your React codebase.

## Overview

ArkJS uses a **Static Analysis** approach. Instead of running your code to find tools, it parses the Abstract Syntax Tree (AST) of your source files. This happens during the build process (via Webpack/Next.js plugin).

## The Extraction Process

1.  **Plugin Hook**: The `ArkJSWebpackPlugin` hooks into `compiler.hooks.beforeCompile` (and `watchRun` for HMR).
2.  **Project Initialization**: We use `ts-morph` to load your `tsconfig.json` and create a virtual representation of your project.
3.  **File Scanning**:
    *   **Full Scan**: On the first build, we iterate through all source files (`.ts`, `.tsx`) excluding `node_modules`.
    *   **Incremental Scan**: On subsequent builds (watch mode), we only re-process files that have changed on disk.
4.  **AST Traversal**: For each file, we look for `CallExpression` nodes matching `useAction`.
5.  **Metadata Extraction**: We analyze the arguments passed to `useAction` to extract:
    *   **Action Name**: Inferred from the variable name, function name, or explicit `name` property.
    *   **Description**: Extracted from JSDoc comments or the `description` property.
    *   **Schema**: We recursively parse the Zod schema definition.

## Schema Parsing (`parseZodChain`)

One of the most complex parts of the compiler is converting Zod chains into JSON Schema.

```typescript
// Source
z.object({
  name: z.string().describe('The user name')
})
```

The compiler sees this as a series of nested `CallExpression` and `PropertyAccessExpression` nodes.

1.  **`z.object(...)`**: Detected as a call to `object`. We traverse the ObjectLiteral passed as an argument.
2.  **`z.string()`**: Detected as a property access to `string`. Mapped to `{ type: 'string' }`.
3.  **`.describe(...)`**: We extract the string literal argument and add it to the schema's `description` field.

### Supported Zod Features

*   **Primitives**: `string`, `number`, `boolean`
*   **Complex Types**:
    *   `z.object()`: Recursive parsing of properties.
    *   `z.array()`: Parses the item schema.
    *   `z.enum()`: Extracts the array of allowed values.
    *   `z.literal()`: Extracts the specific constant value.
    *   `z.nullable()` / `z.optional()`: Adds `null` to the type or marks as optional.
*   **Plain Objects**: You can also pass a plain object literal, which is treated as an implicit `z.object`.

## Incremental Compilation

To ensure fast hot-reloads in Next.js, the `Extractor` maintains a memory cache:

*   `actionCache`: A `Map<FilePath, Action[]>` storing the tools found in each file.

When `watchRun` triggers:
1.  Webpack provides a list of `modifiedFiles`.
2.  We update the `ts-morph` source file for each change.
3.  We re-scan *only* those files.
4.  We update the `actionCache` for those files.
5.  We regenerate the global `.arkjs/tools.json` manifest from the cache.

This turns an O(N) operation into an O(1) operation (relative to project size) for typical edits.
