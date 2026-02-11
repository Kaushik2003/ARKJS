import { RuntimeInterface, RegisteredAction } from '@arkjs/core';

/**
 * Helper to construct the context payload for an LLM interaction.
 * This filters tools and state based on the active scopes, optimizing token usage.
 *
 * @param runtime The active ArkJS runtime instance.
 * @param activeScopes Optional list of scopes to focus on (e.g. ['timeline', 'audio']).
 *                     If empty, returns all tools.
 *
 * @returns An object containing the system prompt context and the list of available tools.
 */
export async function buildLLMContext(runtime: RuntimeInterface, activeScopes: string[] = []) {
  // 1. Get State Context (filtered by scope logic inside getGlobalContext if implemented,
  //    currently returns all or we can implement filtering here if we add scope to context providers)
  const stateContext = await runtime.getGlobalContext(activeScopes);

  // 2. Get Tools
  let tools: RegisteredAction[] = [];

  if (activeScopes.length > 0) {
      // Collect tools from all active scopes
      const toolSet = new Set<RegisteredAction>();
      for (const scope of activeScopes) {
          const scopedTools = (runtime as any).getActionsByScope(scope); // Cast because we just added this method
          scopedTools.forEach((t: RegisteredAction) => toolSet.add(t));
      }
      tools = Array.from(toolSet);
  } else {
      // Fallback to all tools if no scope specified
      tools = runtime.getRegisteredActions();
  }

  // 3. Construct System Prompt Segment
  const systemPrompt = `
Current Application State:
${JSON.stringify(stateContext, null, 2)}

Active Scopes: ${activeScopes.length > 0 ? activeScopes.join(', ') : 'Global'}
`.trim();

  return {
    systemPrompt,
    tools: tools.map(t => ({
      type: 'function',
      function: {
        name: t.id,
        description: t.metadata.description || '',
        parameters: t.schema
      }
    }))
  };
}
