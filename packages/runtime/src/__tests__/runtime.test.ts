import { describe, it, expect, vi, beforeEach } from 'vitest';
import { z } from 'zod';
import { ArkJSRuntime } from '../runtime';

describe('ArkJSRuntime', () => {
  let runtime: ArkJSRuntime;

  beforeEach(() => {
    runtime = new ArkJSRuntime({
      sessionId: 'test-session',
      userId: 'test-user',
    });
  });

  describe('register / unregister', () => {
    it('should register an action and return a unique ID', () => {
      const id = runtime.register({
        componentId: 'comp-1',
        componentName: 'TestComponent',
        name: 'doSomething',
        schema: z.object({ value: z.string() }),
        metadata: { description: 'Test action' },
        execute: vi.fn(),
      });

      expect(id).toBeTruthy();
      expect(id).toContain('comp-1');
    });

    it('should unregister an action', () => {
      const id = runtime.register({
        componentId: 'comp-1',
        componentName: 'TestComponent',
        name: 'doSomething',
        schema: z.object({ value: z.string() }),
        metadata: {},
        execute: vi.fn(),
      });

      runtime.unregister(id);

      const actions = runtime.getRegisteredActions();
      expect(actions).toHaveLength(0);
    });

    it('should handle unregistering a non-existent action gracefully', () => {
      expect(() => runtime.unregister('non-existent')).not.toThrow();
    });
  });

  describe('getActionsByToolName', () => {
    it('should look up actions by ComponentName.ActionName', () => {
      const id = runtime.register({
        componentId: 'comp-1',
        componentName: 'Card',
        name: 'update',
        schema: z.object({}),
        metadata: {},
        execute: vi.fn(),
      });

      const found = runtime.getActionsByToolName('Card.update');
      expect(found).toHaveLength(1);
      expect(found[0].id).toBe(id);
    });

    it('should look up actions by sanitized name (OpenAI format)', () => {
      const id = runtime.register({
        componentId: 'comp-1',
        componentName: 'SmartHomeActions',
        name: 'controlLights',
        schema: z.object({}),
        metadata: {},
        execute: vi.fn(),
      });

      // Canonical name
      expect(runtime.getActionsByToolName('SmartHomeActions.controlLights')).toHaveLength(1);

      // Sanitized name
      expect(runtime.getActionsByToolName('SmartHomeActions_controlLights')).toHaveLength(1);
      expect(runtime.getActionsByToolName('SmartHomeActions_controlLights')[0].id).toBe(id);
    });

    it('should return empty array for unknown tool names', () => {
      expect(runtime.getActionsByToolName('Unknown.tool')).toEqual([]);
    });

    it('should remove index entries on unregister', () => {
      const id = runtime.register({
        componentId: 'comp-1',
        componentName: 'Card',
        name: 'update',
        schema: z.object({}),
        metadata: {},
        execute: vi.fn(),
      });

      runtime.unregister(id);
      expect(runtime.getActionsByToolName('Card.update')).toEqual([]);
    });
  });

  describe('getRegisteredActions', () => {
    it('should return all registered actions', () => {
      runtime.register({
        componentId: 'comp-1',
        name: 'action1',
        schema: z.object({}),
        metadata: {},
        execute: vi.fn(),
      });
      runtime.register({
        componentId: 'comp-2',
        name: 'action2',
        schema: z.object({}),
        metadata: {},
        execute: vi.fn(),
      });

      expect(runtime.getRegisteredActions()).toHaveLength(2);
    });
  });

  describe('executeAction', () => {
    it('should execute an action with validated input', async () => {
      const executeFn = vi.fn().mockResolvedValue({ success: true });
      const id = runtime.register({
        componentId: 'comp-1',
        componentName: 'Test',
        name: 'doIt',
        schema: z.object({ title: z.string() }),
        metadata: {},
        execute: executeFn,
      });

      const result = await runtime.executeAction(id, { title: 'Hello' });

      expect(result).toEqual({ success: true });
      expect(executeFn).toHaveBeenCalledWith(
        { title: 'Hello' },
        expect.objectContaining({
          sessionId: 'test-session',
          userId: 'test-user',
          componentId: 'comp-1',
        })
      );
    });

    it('should throw on invalid input', async () => {
      const id = runtime.register({
        componentId: 'comp-1',
        name: 'doIt',
        schema: z.object({ title: z.string() }),
        metadata: {},
        execute: vi.fn(),
      });

      await expect(runtime.executeAction(id, { title: 123 })).rejects.toThrow();
      // The execute function should not be called when validation fails
      const action = runtime.getRegisteredActions().find(a => a.id === id);
      expect(action?.execute).not.toHaveBeenCalled();
    });

    it('should throw for non-existent action ID', async () => {
      await expect(runtime.executeAction('non-existent', {})).rejects.toThrow('Action not found');
    });

    it('should emit error event when action fails', async () => {
      const executeFn = vi.fn().mockRejectedValue(new Error('boom'));
      const id = runtime.register({
        componentId: 'comp-1',
        name: 'fail',
        schema: z.object({}),
        metadata: {},
        execute: executeFn,
      });

      const listener = vi.fn();
      runtime.subscribe(listener);

      await expect(runtime.executeAction(id, {})).rejects.toThrow('boom');
      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error' })
      );
    });
  });

  describe('component state', () => {
    it('should store and retrieve component state', () => {
      runtime.setComponentState('comp-1', { count: 42 });
      expect(runtime.getComponentState('comp-1')).toEqual({ count: 42 });
    });

    it('should return undefined for unknown component', () => {
      expect(runtime.getComponentState('unknown')).toBeUndefined();
    });

    it('should emit state-change event', () => {
      const listener = vi.fn();
      runtime.subscribe(listener);

      runtime.setComponentState('comp-1', { x: 1 });

      expect(listener).toHaveBeenCalledWith({
        type: 'state-change',
        payload: { componentId: 'comp-1', state: { x: 1 } },
      });
    });
  });

  describe('getGlobalContext', () => {
    it('should return component states grouped by component name', async () => {
      runtime.register({
        componentId: 'comp-1',
        componentName: 'Card',
        name: 'action1',
        schema: z.object({}),
        metadata: {},
        execute: vi.fn(),
      });

      runtime.setComponentState('comp-1', { title: 'Hello' });

      const ctx = await runtime.getGlobalContext();
      expect(ctx).toEqual({
        Card: [{ title: 'Hello' }],
      });
    });

    it('should use UnknownComponent for unindexed components', async () => {
      runtime.setComponentState('orphan-comp', { data: 'test' });

      const ctx = await runtime.getGlobalContext();
      expect(ctx).toEqual({
        UnknownComponent: [{ data: 'test' }],
      });
    });
  });

  describe('showToast', () => {
    it('should emit toast event', () => {
      const listener = vi.fn();
      runtime.subscribe(listener);

      runtime.showToast('Hello!', 'success');

      expect(listener).toHaveBeenCalledWith({
        type: 'toast',
        payload: { message: 'Hello!', type: 'success' },
      });
    });
  });

  describe('subscribe', () => {
    it('should return an unsubscribe function', () => {
      const listener = vi.fn();
      const unsub = runtime.subscribe(listener);

      runtime.showToast('test', 'info');
      expect(listener).toHaveBeenCalledTimes(1);

      unsub();
      runtime.showToast('test2', 'info');
      expect(listener).toHaveBeenCalledTimes(1);
    });
  });

  describe('session and user', () => {
    it('should use provided sessionId and userId', () => {
      expect(runtime.sessionId).toBe('test-session');
      expect(runtime.userId).toBe('test-user');
    });

    it('should auto-generate sessionId if not provided', () => {
      const rt = new ArkJSRuntime();
      expect(rt.sessionId).toMatch(/^session_/);
    });
  });
});
