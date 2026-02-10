# Compiler Internals

The `@arkjs/compiler` package is the bridge between your static codebase and the dynamic runtime. It is responsible for analyzing your React components at build time to extract tool definitions without running the code.

## The Problem

Traditional function calling with LLMs requires sending a JSON Schema of available tools. Manually keeping this schema in sync with your code is error-prone. ArkJS solves this by **inferring** the schema directly from your implementation.

## How it Works

The compiler is a Next.js/Webpack plugin that runs during the build process. It uses `ts-morph` (a wrapper around the TypeScript Compiler API) to perform static analysis.

### 1. AST Traversal

The `Extractor` class scans your source files for `CallExpression` nodes matching `useAction`.

```typescript
// packages/compiler/src/extractor.ts
const callExpressions = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);
// ... checks if expression.getText() === 'useAction'
```

It identifies the call and extracts the arguments.

### 2. Zod Schema Extraction

The most complex part is converting Zod schema definitions (which are runtime code) into a static JSON object. The compiler recursively parses the AST of the Zod chain.

**Example Input:**
```typescript
z.object({
  title: z.string().describe('The headline')
})
```

**AST Analysis:**
1.  Finds `z.object`.
2.  Iterates over properties in the object literal.
3.  Sees `title`.
4.  Parses the initializer `z.string().describe(...)`.
    *   It sees a call to `.describe()`.
    *   It extracts the argument `'The headline'`.
    *   It recurses on the expression `z.string()`.
    *   It identifies the base type as `string`.

This results in:
```json
{
  "type": "object",
  "properties": {
    "title": { "type": "string", "description": "The headline" }
  },
  "required": ["title"]
}
```

### 3. JSDoc Metadata

The compiler also looks for JSDoc comments attached to the `useAction` call or its variable declaration to extract metadata like prompts and descriptions.

```typescript
/**
 * @description Updates the card content
 * @prompt change the card text to ...
 */
const [updateContent] = useAction(...)
```

The `Extractor` parses these tags and adds them to the tool definition.

### 4. Manifest Generation

Finally, all discovered tools are aggregated into a single JSON file: `.arkjs/tools.json`.

```json
{
  "tools": [
    {
      "id": "CardDesigner.updateContent",
      "name": "updateContent",
      "component": "CardDesigner",
      "description": "Updates the card content",
      "prompts": ["change the card text to ..."],
      "schema": { ... }
    }
  ]
}
```

This file serves as the "contract" that the runtime and the AI use to understand what capabilities your application has.
