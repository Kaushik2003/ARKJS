# @arkjs/compiler

The compiler is responsible for extracting "Tool Definitions" from your "UI Code".

## How it works

1.  It hooks into the Webpack/Next.js build process via a plugin.
2.  It uses `ts-morph` to parse the TypeScript AST of your project.
3.  It looks for `useAction` calls.
4.  It analyzes the `schema` property (expecting a Zod chain).
5.  It converts the Zod definition into a JSON Schema-like object.
6.  It writes the result to `.arkjs/tools.json`.

## Supported Patterns

The static analyzer understands the following Zod patterns:

*   `z.object({ ... })`
*   `z.string()`
*   `z.number()`
*   `z.boolean()`
*   `.describe("...")`
*   `.optional()` (infers required fields)

## Configuration

In `next.config.mjs`:

```js
import { arkjsNext } from '@arkjs/compiler';

export default arkjsNext(nextConfig);
```
