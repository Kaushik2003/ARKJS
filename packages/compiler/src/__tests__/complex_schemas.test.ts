import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Extractor } from '../extractor';
import fs from 'fs/promises';
import path from 'path';

const TEST_DIR = path.join(__dirname, 'temp_schemas');

describe('Complex Schema Extraction', () => {
  beforeEach(async () => {
    await fs.mkdir(TEST_DIR, { recursive: true });
    await fs.writeFile(path.join(TEST_DIR, 'tsconfig.json'), JSON.stringify({
      compilerOptions: { target: 'ES2020', module: 'commonjs' }
    }));
  });

  afterEach(async () => {
    await fs.rm(TEST_DIR, { recursive: true, force: true });
  });

  it('should extract nested objects and arrays', async () => {
    const file = path.join(TEST_DIR, 'complex.tsx');
    await fs.writeFile(file, `
      import { useAction } from '@arkjs/core';
      import { z } from 'zod';

      const [complexAction] = useAction({
        name: 'complex',
        schema: z.object({
          user: z.object({
            name: z.string(),
            age: z.number().optional(),
            tags: z.array(z.string()).describe('User tags')
          }),
          status: z.enum(['active', 'inactive']),
          metadata: z.object({
             lastLogin: z.string().describe('ISO date')
          }).optional()
        }),
        execute: async () => {}
      }, 'ComplexComp');
    `);

    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    const manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    const schema = manifest.tools[0].schema;

    expect(schema.type).toBe('object');
    expect(schema.properties.user.type).toBe('object');
    expect(schema.properties.user.properties.name.type).toBe('string');
    expect(schema.properties.user.required).toContain('name');
    expect(schema.properties.user.required).not.toContain('age');
    expect(schema.properties.user.properties.tags.type).toBe('array');
    expect(schema.properties.user.properties.tags.items.type).toBe('string');
    expect(schema.properties.user.properties.tags.description).toBe('User tags');

    expect(schema.properties.status.type).toBe('string');
    expect(schema.properties.status.enum).toEqual(['active', 'inactive']);

    expect(schema.required).toContain('user');
    expect(schema.required).toContain('status');
    expect(schema.required).not.toContain('metadata');
  });

  it('should extract literal and nullable', async () => {
    const file = path.join(TEST_DIR, 'literal.tsx');
    await fs.writeFile(file, `
      import { useAction } from '@arkjs/core';
      import { z } from 'zod';

      const [literalAction] = useAction({
        name: 'literal',
        schema: z.object({
          type: z.literal('custom'),
          count: z.literal(10),
          isActive: z.literal(true),
          maybe: z.string().nullable()
        }),
        execute: async () => {}
      }, 'LiteralComp');
    `);

    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    const manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    const schema = manifest.tools[0].schema;

    expect(schema.properties.type).toEqual({ type: 'string', const: 'custom' });
    expect(schema.properties.count).toEqual({ type: 'number', const: 10 });
    expect(schema.properties.isActive).toEqual({ type: 'boolean', const: true });
    expect(schema.properties.maybe.type).toEqual(['string', 'null']);
  });
});
