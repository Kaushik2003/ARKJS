import { useState, useEffect, useId } from 'react';
import { useArkRuntime } from './context';

/**
 * A hook that syncs local component state with the global ArkJS runtime.
 * This allows AI agents to "see" and "read" this state when executing tools in this component context.
 *
 * @param initialState Initial state value or initializer function
 * @param componentName Optional name of the component. Required if you want the AI to associate this state with a specific toolset (e.g. 'CardDesigner').
 */
export function useArkState<T>(initialState: T | (() => T), componentName?: string): [T, React.Dispatch<React.SetStateAction<T>>] {
  const runtime = useArkRuntime();
  const componentId = useId();
  const [state, setState] = useState<T>(initialState);

  // Sync to runtime whenever state changes
  useEffect(() => {
      // If componentName is provided, it helps the runtime group state by component name
      runtime.setComponentState(componentId, state, componentName);

      return () => {
          // Clean up state on unmount
          // Currently we set it to null to indicate removal, assuming runtime handles it or just keeps it as null
          // Ideally we would delete the key, but setComponentState is what we have.
          runtime.setComponentState(componentId, null, componentName);
      };
  }, [componentId, state, runtime, componentName]);

  return [state, setState];
}
