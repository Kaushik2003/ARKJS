import { OpenAIProvider } from '@arkjs/ai';
import toolsManifest from '@/../.arkjs/tools.json';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set. Please add it to your environment variables.');
    }

    // Initialize OpenAI Provider
    const llm = new OpenAIProvider(apiKey);

    console.log(`[API] Processing chat request with ${messages.length} messages.`);

    // Convert tools from manifest to OpenAI format
    const tools = toolsManifest.tools.map(t => ({
      type: 'function' as const, // Explicitly cast to 'function' literal type
      function: {
        name: t.id.replace(/\./g, '_'), // Ensure name is valid (no dots)
        description: t.description || `Execute the ${t.name} action.`,
        parameters: t.schema
      }
    }));

    console.log(`[API] Available tools:`, tools.map(t => t.function.name));

    // Call OpenAI
    const response: any = await llm.chat({
      messages,
      tools
    });

    // Log the response for debugging
    if (response.choices?.[0]?.message?.tool_calls) {
        console.log('[API] LLM decided to call tools:',
            response.choices[0].message.tool_calls.map((tc: any) => tc.function.name)
        );
    } else {
        console.log('[API] LLM responded with text content.');
    }

    return Response.json(response);

  } catch (error: any) {
    console.error('[API] Chat Error:', error);
    return Response.json({
        choices: [{
            message: {
                role: 'assistant',
                content: `Error: ${error.message || 'An unexpected error occurred.'}`
            }
        }],
        error: error.message
    }, { status: 500 });
  }
}
