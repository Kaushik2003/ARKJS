import { ActionContext, RegisteredAction, RuntimeInterface, Logger } from '@arkjs/core';
import { z } from 'zod';

/**
 * Default logger implementation using `console`.
 */
class ConsoleLogger implements Logger {
  info(message: string, ...args: any[]) { console.log(`[Info] ${message}`, ...args); }
  warn(message: string, ...args: any[]) { console.warn(`[Warn] ${message}`, ...args); }
  error(message: string, ...args: any[]) { console.error(`[Error] ${message}`, ...args); }
  debug(message: string, ...args: any[]) { console.debug(`[Debug] ${message}`, ...args); }
}

/**
 * The core runtime engine of ArkJS.
 * It manages the lifecycle of actions, state synchronization, and execution flow.
 *
 * It acts as a bridge between the static world (Tool Manifests) and the dynamic world
 * (React Component Instances).
 */
export class ArkJSRuntime implements RuntimeInterface {
  private actions = new Map<string, RegisteredAction>();
  private componentState = new Map<string, any>();
  private listeners = new Set<(event: any) => void>();

  // Fast lookup index: "ComponentName.ActionName" -> Set<ActionId>
  // This allows O(1) lookup when the LLM asks to run "CardDesigner.updateContent"
  private actionIndex = new Map<string, Set<string>>();

  // Fast lookup: componentId -> componentName for getGlobalContext
  private componentNameIndex = new Map<string, string>();

  public sessionId: string;
  public userId?: string;
  public logger: Logger;

  constructor(options: { sessionId?: string; userId?: string; logger?: Logger } = {}) {
    this.sessionId = options.sessionId || `session_${Math.random().toString(36).substring(2)}`;
    this.userId = options.userId;
    this.logger = options.logger || new ConsoleLogger();
  }

  /**
   * Registers an action from a React component.
   * Called automatically by the `useAction` hook.
   */
  register(action: Omit<RegisteredAction, 'id'>): string {
    // Generate a unique instance ID.
    // Format: componentId.randomStr
    const id = `${action.componentId}.${Math.random().toString(36).substring(2, 9)}`;
    const fullAction: RegisteredAction = { ...action, id };

    this.actions.set(id, fullAction);

    // Index by semantic name if available (e.g. "CardDesigner.updateContent")
    if (action.componentName && action.name) {
      const key = `${action.componentName}.${action.name}`;
      if (!this.actionIndex.has(key)) {
        this.actionIndex.set(key, new Set());
      }
      this.actionIndex.get(key)!.add(id);
    }

    // Track componentId -> componentName for fast context lookup
    if (action.componentName) {
      this.componentNameIndex.set(action.componentId, action.componentName);
    }

    this.logger.debug(`Registered action: ${id} (${action.componentName || '?'}.${action.name || '?'})`);
    return id;
  }

  unregister(actionId: string): void {
    const action = this.actions.get(actionId);
    if (action && action.componentName && action.name) {
       const key = `${action.componentName}.${action.name}`;
       const set = this.actionIndex.get(key);
       if (set) {
         set.delete(actionId);
         if (set.size === 0) {
           this.actionIndex.delete(key);
         }
       }
    }
    this.actions.delete(actionId);
    this.logger.debug(`Unregistered action: ${actionId}`);
  }

  getActionsByToolName(toolName: string): RegisteredAction[] {
    const ids = this.actionIndex.get(toolName);
    if (!ids) return [];
    return Array.from(ids).map(id => this.actions.get(id)!).filter(Boolean) as RegisteredAction[];
  }

  getRegisteredActions(): RegisteredAction[] {
    return Array.from(this.actions.values());
  }

  /**
   * Returns a simplified state snapshot of all registered components.
   * This logic assumes components store their state in the runtime via `setComponentState`.
   * Note: The current `useAction` implementation DOES NOT auto-sync local React state to the runtime.
   * Components need to explicitly call `setComponentState` or we need to enhance `useAction` to do so.
   *
   * For V1, we will return the state managed by `setComponentState`.
   */
  async getGlobalContext(): Promise<Record<string, any>> {
    const context: Record<string, any> = {};

    for (const [componentId, state] of this.componentState.entries()) {
        const componentName = this.componentNameIndex.get(componentId) || 'UnknownComponent';

        if (!context[componentName]) {
            context[componentName] = [];
        }
        context[componentName].push(state);
    }

    return context;
  }

  getComponentState(componentId: string): any {
    return this.componentState.get(componentId);
  }

  setComponentState(componentId: string, state: any, componentName?: string): void {
    this.componentState.set(componentId, state);
    if (componentName) {
      this.componentNameIndex.set(componentId, componentName);
    }
    this.emit('state-change', { componentId, state });
  }

  /**
   * Executes an action. This is the critical path for AI -> UI control.
   */
  async executeAction(actionId: string, input: any, ctxOverride: Partial<ActionContext> = {}): Promise<any> {
    const action = this.actions.get(actionId);

    if (!action) {
       const error = new Error(`Action not found: ${actionId}`);
       this.logger.error(error.message);
       throw error;
    }

    try {
        // Runtime validation using the Zod schema
        const validated = action.schema.parse(input);

        // Build the execution context
        const ctx: ActionContext = {
          sessionId: this.sessionId,
          userId: this.userId,
          componentId: action.componentId,
          getState: () => this.getComponentState(action.componentId),
          setState: (updater) => this.setComponentState(action.componentId, updater),
          // Bind methods to ensure 'this' context is preserved when called inside closures
          showToast: this.showToast.bind(this),
          requestConfirmation: this.requestConfirmation.bind(this),
          logger: this.logger,
          ...ctxOverride
        };

        this.logger.info(`Executing action ${actionId}`, input);

        // Run the component's logic
        const result = await action.execute(validated, ctx);

        this.logger.info(`Action ${actionId} completed`, result);
        return result;
    } catch (error: any) {
        this.logger.error(`Action ${actionId} failed`, error);
        this.emit('error', { actionId, error });
        throw error;
    }
  }

  showToast(message: string, type: 'success' | 'error' | 'info') {
    this.logger.info(`[Toast] [${type}] ${message}`);
    this.emit('toast', { message, type });
  }

  async requestConfirmation(message: string): Promise<boolean> {
    this.logger.info(`[Confirm] ${message}`);
    if (typeof window !== 'undefined' && window.confirm) {
       return window.confirm(message);
    }
    return true;
  }

  subscribe(listener: (event: any) => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); return true; };
  }

  private emit(type: string, payload: any) {
    this.listeners.forEach(l => l({ type, payload }));
  }
}
