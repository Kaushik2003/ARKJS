// examples/form-builder/src/app/api/chat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { OpenAIProvider, GeminiProvider, MockProvider, LLMProvider, ChatRequest } from '@arkjs/ai';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    let provider: LLMProvider;

    // Select Provider based on Env Vars
    if (process.env.AI_PROVIDER === 'gemini' && process.env.GOOGLE_API_KEY) {
        provider = new GeminiProvider(process.env.GOOGLE_API_KEY);
    } else if (process.env.OPENAI_API_KEY) {
        provider = new OpenAIProvider(process.env.OPENAI_API_KEY);
    } else {
        provider = new MockProvider();
    }

    if (provider instanceof MockProvider) {
        const lastUserMessage = messages[messages.length - 1].content.toLowerCase();

        // Mock responses for demo
        if (lastUserMessage.includes('survey') || lastUserMessage.includes('form')) {
            return NextResponse.json({
                role: 'assistant',
                content: null,
                tool_calls: [{
                    id: 'call_mock_123',
                    type: 'function',
                    function: {
                        name: 'FormBuilder_addFields',
                        arguments: JSON.stringify({
                            fields: [
                                { type: 'text', label: 'Name', required: true, placeholder: 'Your Name' },
                                { type: 'text', label: 'Order', required: true, placeholder: 'What did you order?' },
                                { type: 'number', label: 'Rating', required: true, placeholder: '1-5' },
                                { type: 'textarea', label: 'Comments', required: false, placeholder: 'Any feedback?' }
                            ]
                        })
                    }
                }]
            });
        }

        if (lastUserMessage.includes('remove') && lastUserMessage.includes('name')) {
             return NextResponse.json({
                role: 'assistant',
                content: null,
                tool_calls: [{
                    id: 'call_mock_124',
                    type: 'function',
                    function: {
                        name: 'FormBuilder_removeField',
                        arguments: JSON.stringify({
                            targetLabel: 'Name'
                        })
                    }
                }]
            });
        }

        return NextResponse.json({
            role: 'assistant',
            content: "I'm running in mock mode. Set OPENAI_API_KEY to use real AI. Try asking to 'Create a survey'."
        });
    }

    let tools: any[] = [];
    try {
      const manifestPath = path.join(process.cwd(), '.arkjs/tools.json');
      if (fs.existsSync(manifestPath)) {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

        tools = manifest.tools.map((tool: any) => {
          const parameters = tool.schema || { type: 'object', properties: {} };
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
