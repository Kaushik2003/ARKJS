import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Extractor } from '../extractor';
import fs from 'fs/promises';
import path from 'path';

const TEST_DIR = path.join(__dirname, 'temp_incremental');

describe('Incremental Extraction', () => {
  beforeEach(async () => {
    await fs.mkdir(TEST_DIR, { recursive: true });
    await fs.writeFile(path.join(TEST_DIR, 'tsconfig.json'), JSON.stringify({
      compilerOptions: { target: 'ES2020', module: 'commonjs' }
    }));
  });

  afterEach(async () => {
    await fs.rm(TEST_DIR, { recursive: true, force: true });
  });

  it('should update manifest when file changes', async () => {
    const file1 = path.join(TEST_DIR, 'component1.tsx');
    await fs.writeFile(file1, `
      import { useAction } from '@arkjs/core';
      const [doThing] = useAction({ name: 'thing1', schema: {}, execute: async () => {} }, 'Comp1');
    `);

    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    let manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    expect(manifest.tools).toHaveLength(1);
    expect(manifest.tools[0].name).toBe('thing1');

    // Modify file
    await fs.writeFile(file1, `
      import { useAction } from '@arkjs/core';
      const [doThing] = useAction({ name: 'thing1_updated', schema: {}, execute: async () => {} }, 'Comp1');
    `);

    // Run incremental scan
    await extractor.incrementalScan([file1]);

    manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    expect(manifest.tools).toHaveLength(1);
    expect(manifest.tools[0].name).toBe('thing1_updated');
  });

  it('should handle new files in incremental scan', async () => {
    const extractor = new Extractor({ rootRequest: TEST_DIR });
    await extractor.scan();

    const file2 = path.join(TEST_DIR, 'component2.tsx');
    await fs.writeFile(file2, `
      import { useAction } from '@arkjs/core';
      const [doOther] = useAction({ name: 'thing2', schema: {}, execute: async () => {} }, 'Comp2');
    `);

    await extractor.incrementalScan([file2]);

    const manifest = JSON.parse(await fs.readFile(path.join(TEST_DIR, '.arkjs/tools.json'), 'utf-8'));
    expect(manifest.tools).toHaveLength(1);
    expect(manifest.tools[0].name).toBe('thing2');
  });
});
