import OpenAI from 'openai';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | null;
  tool_calls?: any[];
}

export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description?: string;
    parameters: any;
  };
}

export interface ChatRequest {
  messages: ChatMessage[];
  tools?: ToolDefinition[];
}

export interface ChatResponse {
  message: ChatMessage;
}

export interface LLMProvider {
  chat(request: ChatRequest): Promise<ChatResponse>;
}

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string = 'gpt-3.5-turbo') {
    this.client = new OpenAI({ apiKey });
    this.model = model;
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: request.messages as any,
      tools: request.tools as any,
      tool_choice: request.tools && request.tools.length > 0 ? 'auto' : undefined,
    });

    const choice = response.choices[0];
    return {
      message: {
        role: choice.message.role,
        content: choice.message.content,
        tool_calls: choice.message.tool_calls,
      },
    };
  }
}

export class GeminiProvider implements LLMProvider {
  private client: GoogleGenerativeAI;
  private model: string;

  constructor(apiKey: string, model: string = 'gemini-pro') {
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = model;
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    const model = this.client.getGenerativeModel({ model: this.model });

    const tools = request.tools?.map(tool => ({
        functionDeclarations: [{
            name: tool.function.name,
            description: tool.function.description || '',
            parameters: this.mapSchema(tool.function.parameters)
        }]
    }));

    const history = request.messages.slice(0, -1).map(msg => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content || '' }]
    }));

    const lastMsg = request.messages[request.messages.length - 1];

    const chatSession = model.startChat({
        history: history as any,
        tools: tools as any
    });

    const result = await chatSession.sendMessage(lastMsg.content || '');
    const response = await result.response;
    const text = response.text();
    const functionCalls = response.functionCalls();

    const tool_calls = functionCalls?.map(fc => ({
        id: `call_${Math.random().toString(36).substring(2)}`,
        type: 'function',
        function: {
            name: fc.name,
            arguments: JSON.stringify(fc.args)
        }
    }));

    return {
        message: {
            role: 'assistant',
            content: text,
            tool_calls: tool_calls && tool_calls.length > 0 ? tool_calls : undefined
        }
    };
  }

  private mapSchema(jsonSchema: any): any {
      // Basic mapping to Gemini SchemaType
      if (!jsonSchema) return undefined;
      return {
          type: SchemaType.OBJECT,
          properties: jsonSchema.properties,
          required: jsonSchema.required
      };
  }
}

export class MockProvider implements LLMProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const lastMsg = request.messages[request.messages.length - 1];
    const content = lastMsg.content?.toLowerCase() || '';

    // Card Designer Mock Logic
    if (content.includes('hello') || content.includes('birthday')) {
        const updateTool = request.tools?.find(t => t.function.name.includes('updateContent'));
        if (updateTool) {
            return {
                message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [{
                        id: 'mock_call',
                        type: 'function',
                        function: {
                            name: updateTool.function.name,
                            arguments: JSON.stringify({
                                title: 'Happy Birthday!',
                                message: 'Hope you have a fantastic day!'
                            })
                        }
                    }]
                }
            };
        }
    }

    if (content.includes('spooky') || content.includes('dark')) {
        const styleTool = request.tools?.find(t => t.function.name.includes('updateStyle'));
        if (styleTool) {
            return {
                message: {
                    role: 'assistant',
                    content: null,
                    tool_calls: [{
                        id: 'mock_call_style',
                        type: 'function',
                        function: {
                            name: styleTool.function.name,
                            arguments: JSON.stringify({
                                backgroundColor: '#000000',
                                textColor: '#ff6600',
                                borderColor: '#ff0000'
                            })
                        }
                    }]
                }
            };
        }
    }

    return {
      message: {
        role: 'assistant',
        content: 'I am a mock AI. Try asking to "update the card" or "make it spooky".'
      }
    };
  }
}
