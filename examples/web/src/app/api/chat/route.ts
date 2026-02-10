// examples/web/src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { OpenAIProvider, MockProvider, LLMProvider, ChatRequest } from '@arkjs/ai';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    let provider: LLMProvider;
    if (process.env.OPENAI_API_KEY) {
        provider = new OpenAIProvider(process.env.OPENAI_API_KEY);
    } else {
        provider = new MockProvider();
    }

    if (!process.env.OPENAI_API_KEY) {
        const lastUserMessage = messages[messages.length - 1].content.toLowerCase();
        if (lastUserMessage.includes('hello')) {
            return NextResponse.json({
                role: 'assistant',
                content: null,
                tool_calls: [{
                    id: 'call_mock_123',
                    type: 'function',
                    function: {
                        name: 'CardDesigner_updateContent',
                        arguments: JSON.stringify({
                            title: 'Happy Birthday!',
                            message: 'Hope you have a fantastic day.'
                        })
                    }
                }]
            });
        }
        return NextResponse.json({
            role: 'assistant',
            content: "I'm running in mock mode. Set OPENAI_API_KEY to use real AI."
        });
    }

    let tools: any[] = [];
    try {
      const manifestPath = path.join(process.cwd(), '.arkjs/tools.json');
      if (fs.existsSync(manifestPath)) {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

        tools = manifest.tools.map((tool: any) => {
          // Use extracted schema directly!
          // Fallback to empty object if schema extraction failed but it shouldn't now.
          const parameters = tool.schema || { type: 'object', properties: {} };

          // Sanitize name for OpenAI (CardDesigner.updateContent -> CardDesigner_updateContent)
          const sanitizedName = tool.id.replace(/\./g, '_');

          return {
            type: 'function',
            function: {
              name: sanitizedName,
              description: tool.description,
              parameters
            }
          };
        });
      }
    } catch (e) {
      console.error('Failed to load tools manifest', e);
    }

    const chatRequest: ChatRequest = {
        messages: messages.map((m: any) => ({
            role: m.role,
            content: m.content || null,
            tool_calls: m.tool_calls
        })),
        tools: tools.length > 0 ? tools : undefined
    };

    const response = await provider.chat(chatRequest);

    return NextResponse.json(response.message);

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({
        error: error.message || 'An error occurred processing your request.'
    }, { status: 500 });
  }
}
