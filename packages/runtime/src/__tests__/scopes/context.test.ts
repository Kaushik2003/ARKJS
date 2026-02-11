import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ArkJSRuntime } from '../../runtime';
import { z } from 'zod';

describe('ArkJSRuntime - Scopes & Context Providers', () => {
  let runtime: ArkJSRuntime;

  beforeEach(() => {
    runtime = new ArkJSRuntime({ logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } });
  });

  describe('Tool Scopes', () => {
    it('should index actions by scope', () => {
      const actionId = runtime.register({
        componentId: 'TimelineComp',
        name: 'splitClip',
        schema: z.object({}),
        execute: async () => {},
        metadata: { scopes: ['timeline', 'editing'] }
      });

      const timelineTools = runtime.getActionsByScope('timeline');
      expect(timelineTools).toHaveLength(1);
      expect(timelineTools[0].id).toBe(actionId);

      const editingTools = runtime.getActionsByScope('editing');
      expect(editingTools).toHaveLength(1);

      const audioTools = runtime.getActionsByScope('audio');
      expect(audioTools).toHaveLength(0);
    });

    it('should unregister actions from scope index', () => {
      const actionId = runtime.register({
        componentId: 'TimelineComp',
        name: 'splitClip',
        schema: z.object({}),
        execute: async () => {},
        metadata: { scopes: ['timeline'] }
      });

      runtime.unregister(actionId);
      const timelineTools = runtime.getActionsByScope('timeline');
      expect(timelineTools).toHaveLength(0);
    });
  });

  describe('Context Providers', () => {
    it('should register and execute context providers', async () => {
      const mockProvider = vi.fn(() => ({ clips: 5 }));

      runtime.registerContextProvider('TimelineComp', 'Timeline', mockProvider);

      const context = await runtime.getGlobalContext();

      expect(mockProvider).toHaveBeenCalled();
      expect(context.Timeline).toEqual({ clips: 5 });
    });

    it('should unregister context providers', async () => {
      runtime.registerContextProvider('TimelineComp', 'Timeline', () => ({}));
      runtime.unregisterContextProvider('TimelineComp', 'Timeline');

      const context = await runtime.getGlobalContext();
      expect(context.Timeline).toBeUndefined();
    });

    it('should merge multiple providers with same key into array', async () => {
      runtime.registerContextProvider('Comp1', 'Track', () => ({ id: 1 }));
      runtime.registerContextProvider('Comp2', 'Track', () => ({ id: 2 }));

      const context = await runtime.getGlobalContext();
      expect(context.Track).toHaveLength(2);
      expect(context.Track).toContainEqual({ id: 1 });
      expect(context.Track).toContainEqual({ id: 2 });
    });
  });
});
