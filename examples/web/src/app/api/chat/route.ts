import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

// This is a temporary manual registry for tool schemas because the current compiler implementation
// does not yet fully serialize Zod schemas to JSON Schema.
const SCHEMA_REGISTRY: Record<string, any> = {
  'trimClip': {
    type: 'object',
    properties: {
      clipId: { type: 'string', description: 'ID of clip to trim' },
      startTime: { type: 'number', description: 'Start time in seconds' },
      endTime: { type: 'number', description: 'End time in seconds' }
    },
    required: ['clipId', 'startTime', 'endTime']
  }
};

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'dummy-key', // Use dummy to prevent crash on init
    });

    if (!process.env.OPENAI_API_KEY) {
       // Return a mock response if no key is set to avoid 401
       // This allows the demo UI to function in "offline" mode
       const lastUserMessage = messages[messages.length - 1].content.toLowerCase();
       if (lastUserMessage.includes('trim')) {
           return NextResponse.json({
               role: 'assistant',
               content: null,
               tool_calls: [{
                   id: 'call_mock_123',
                   type: 'function',
                   function: {
                       name: 'VideoEditor_trimClip', // Sanitized name
                       arguments: JSON.stringify({
                           clipId: 'clip_1',
                           startTime: 0,
                           endTime: 5
                       })
                   }
               }]
           });
       }
       return NextResponse.json({
           role: 'assistant',
           content: "I'm running in mock mode because OPENAI_API_KEY is missing. Try asking me to 'trim the clip'."
       });
    }

    let tools: any[] = [];
    try {
      const manifestPath = path.join(process.cwd(), '.arkjs/tools.json');
      if (fs.existsSync(manifestPath)) {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

        tools = manifest.tools.map((tool: any) => {
          const parameters = SCHEMA_REGISTRY[tool.name] || { type: 'object', properties: {} };

          // OpenAI requires names to be ^[a-zA-Z0-9_-]+$
          // Our IDs are "Component.Action". We replace . with _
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

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      tools: tools.length > 0 ? tools : undefined,
      tool_choice: 'auto',
    });

    return NextResponse.json(response.choices[0].message);

  } catch (error: any) {
    console.error('Chat API Error:', error);
    // Return a structured error that the UI can display gracefully
    return NextResponse.json({
        error: error.message || 'An error occurred processing your request.'
    }, { status: 500 });
  }
}
