import { OpenAIProvider } from '@arkjs/ai';
import { ArkJSRuntime } from '@arkjs/runtime';
import toolsManifest from '@/../../.arkjs/tools.json'; // Path might need adjustment depending on build context

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // 1. Initialize LLM
    // In a real app, you'd use process.env.OPENAI_API_KEY
    // For this example, we assume it's set or use a mock if not available?
    // Let's use a mock provider if no key is present to avoid crashing the example.
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return Response.json({
        role: 'assistant',
        content: "I'm in demo mode! Please add your OPENAI_API_KEY to run real commands."
      });
    }

    const llm = new OpenAIProvider(apiKey);

    // 2. Chat with Tools
    const response = await llm.chat({
      messages,
      tools: toolsManifest.tools.map(t => ({
        type: 'function',
        function: {
          name: t.id,
          description: t.description,
          parameters: t.schema
        }
      }))
    });

    return Response.json(response);

  } catch (error: any) {
    console.error('Chat Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
