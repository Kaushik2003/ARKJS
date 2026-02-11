import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Extractor } from '../extractor';
import fs from 'fs/promises';
import path from 'path';

const TEST_DIR = path.join(__dirname, 'temp_api_v2');

describe('API V2 Extraction', () => {
  beforeEach(async () => {
    await fs.mkdir(TEST_DIR, { recursive: true });
    await fs.writeFile(path.join(TEST_DIR, 'tsconfig.json'), JSON.stringify({
      compilerOptions: { target: 'ES2020', module: 'commonjs' }
    }));
  });

  afterEach(async () => {
    await fs.rm(TEST_DIR, { recursive: true, force: true });
  });

  it('should extract action from function argument', async () => {
    const file = path.join(TEST_DIR, 'simple.tsx');
    await fs.writeFile(file, `
      import { useAction } from '@arkjs/core';
      import { z } from 'zod';

      function MyComponent() {
        const simpleAction = useAction(async function doSomething(input) {
            console.log(input);
        }, {
            schema: z.object({ foo: z.string() })
        });
      }
    `);

    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    const manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    expect(manifest.tools).toHaveLength(1);
    const action = manifest.tools[0];

    expect(action.name).toBe('doSomething');
    expect(action.schema.properties.foo.type).toBe('string');
  });

  it('should prefer explicit name over function name', async () => {
    const file = path.join(TEST_DIR, 'explicit.tsx');
    await fs.writeFile(file, `
      import { useAction } from '@arkjs/core';
      import { z } from 'zod';

      function MyComponent() {
        const action = useAction(async function doSomething() {}, {
            name: 'explicitName',
            schema: z.object({})
        });
      }
    `);

    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    const manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    expect(manifest.tools[0].name).toBe('explicitName');
  });

  it('should infer name from variable if function is anonymous', async () => {
    const file = path.join(TEST_DIR, 'arrow.tsx');
    await fs.writeFile(file, `
      import { useAction } from '@arkjs/core';
      import { z } from 'zod';

      function MyComponent() {
        const myArrowAction = useAction(async (input) => {}, {
            schema: z.object({})
        });
      }
    `);

    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    const manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    expect(manifest.tools[0].name).toBe('myArrowAction');
  });

  it('should infer schema from plain object', async () => {
    const file = path.join(TEST_DIR, 'plain_schema.tsx');
    await fs.writeFile(file, `
      import { useAction } from '@arkjs/core';
      import { z } from 'zod';

      function MyComponent() {
        const action = useAction(async (input) => {}, {
            name: 'implicit',
            schema: {
                bar: z.string(),
                baz: z.number().optional()
            }
        });
      }
    `);

    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    const manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    const action = manifest.tools[0];

    expect(action.schema.type).toBe('object');
    expect(action.schema.properties.bar.type).toBe('string');
    expect(action.schema.properties.baz.type).toBe('number');
    expect(action.schema.required).toContain('bar');
    expect(action.schema.required).not.toContain('baz');
  });
});
