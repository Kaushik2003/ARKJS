import { ActionContext, RegisteredAction, RuntimeInterface } from '@arkjs/core';
import { z } from 'zod';

export class ArkJSRuntime implements RuntimeInterface {
  private actions = new Map<string, RegisteredAction>();
  private componentState = new Map<string, any>();
  private listeners = new Set<(event: any) => void>();

  // Index for fast lookup by componentName.actionName
  private actionIndex = new Map<string, Set<string>>();

  public sessionId: string;
  public userId?: string;

  constructor(options: { sessionId?: string; userId?: string } = {}) {
    this.sessionId = options.sessionId || `session_${Math.random().toString(36).substring(2)}`;
    this.userId = options.userId;
  }

  register(action: Omit<RegisteredAction, 'id'>): string {
    const id = `${action.componentId}.${Math.random().toString(36).substring(2, 9)}`;
    const fullAction: RegisteredAction = { ...action, id };

    this.actions.set(id, fullAction);

    if (action.componentName && action.name) {
      const key = `${action.componentName}.${action.name}`;
      if (!this.actionIndex.has(key)) {
        this.actionIndex.set(key, new Set());
      }
      this.actionIndex.get(key)!.add(id);
    }

    console.log(`[ArkJS] Registered action: ${id} (${action.componentName || '?'}.${action.name || '?'})`);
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
    console.log(`[ArkJS] Unregistered action: ${actionId}`);
  }

  getActionsByToolName(toolName: string): RegisteredAction[] {
    const ids = this.actionIndex.get(toolName);
    if (!ids) return [];
    return Array.from(ids).map(id => this.actions.get(id)!).filter(Boolean) as RegisteredAction[];
  }

  getRegisteredActions(): RegisteredAction[] {
    return Array.from(this.actions.values());
  }

  getComponentState(componentId: string): any {
    return this.componentState.get(componentId);
  }

  setComponentState(componentId: string, state: any): void {
    this.componentState.set(componentId, state);
    this.emit('state-change', { componentId, state });
  }

  async executeAction(actionId: string, input: any, ctxOverride: Partial<ActionContext> = {}): Promise<any> {
    const action = this.actions.get(actionId);

    if (!action) {
       throw new Error(`Action not found: ${actionId}`);
    }

    const validated = action.schema.parse(input);

    const ctx: ActionContext = {
      sessionId: this.sessionId,
      userId: this.userId,
      componentId: action.componentId,
      getState: () => this.getComponentState(action.componentId),
      setState: (updater) => this.setComponentState(action.componentId, updater),
      showToast: this.showToast.bind(this),
      requestConfirmation: this.requestConfirmation.bind(this),
      ...ctxOverride
    };

    console.log(`[ArkJS] Executing action ${actionId}`, input);
    const result = await action.execute(validated, ctx);
    console.log(`[ArkJS] Action result`, result);

    return result;
  }

  showToast(message: string, type: 'success' | 'error' | 'info') {
    console.log(`[Toast] [${type}] ${message}`);
    this.emit('toast', { message, type });
  }

  async requestConfirmation(message: string): Promise<boolean> {
    console.log(`[Confirm] ${message}`);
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
