import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

// This is a temporary manual registry for tool schemas because the current compiler implementation
// does not yet fully serialize Zod schemas to JSON Schema.
// In a production version of ArkJS, this would be handled automatically by the compiler.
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
      apiKey: process.env.OPENAI_API_KEY,
    });

    let tools: any[] = [];
    try {
      const manifestPath = path.join(process.cwd(), '.arkjs/tools.json');
      if (fs.existsSync(manifestPath)) {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

        tools = manifest.tools.map((tool: any) => {
          // Use registry or fallback to empty object (void function)
          const parameters = SCHEMA_REGISTRY[tool.name] || { type: 'object', properties: {} };

          if (!SCHEMA_REGISTRY[tool.name]) {
             console.warn(`[ArkJS] No schema definition found for tool "${tool.name}". Using empty parameters.`);
          }

          return {
            type: 'function',
            function: {
              name: tool.id,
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
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
