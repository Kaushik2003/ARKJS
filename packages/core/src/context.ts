import { createContext, useContext } from 'react';
import { RegisteredAction, ActionContext } from './types';

export interface RuntimeInterface {
  register(action: Omit<RegisteredAction, 'id'>): string;
  unregister(actionId: string): void;
  executeAction(actionId: string, input: any, ctx?: Partial<ActionContext>): Promise<any>;

  // Lookup actions by tool name (e.g. "VideoEditor.trimClip")
  getActionsByToolName(toolName: string): RegisteredAction[];
  getRegisteredActions(): RegisteredAction[];

  // State access
  getComponentState(componentId: string): any;
  setComponentState(componentId: string, state: any): void;

  // Global props
  sessionId: string;
  userId?: string;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
  requestConfirmation: (msg: string) => Promise<boolean>;
}

export const ArkRuntimeContext = createContext<RuntimeInterface | null>(null);

export function useArkRuntime() {
  const ctx = useContext(ArkRuntimeContext);
  if (!ctx) {
    throw new Error('useArkRuntime must be used within a ArkRuntimeProvider');
  }
  return ctx;
}
