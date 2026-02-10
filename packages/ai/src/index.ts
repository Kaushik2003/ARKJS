import OpenAI from 'openai';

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

/**
 * Interface for LLM Providers.
 * Implementing this allows swapping OpenAI for Anthropic, Mistral, or local models.
 */
export interface LLMProvider {
  chat(request: ChatRequest): Promise<ChatResponse>;
}

/**
 * OpenAI implementation of the LLMProvider.
 */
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

/**
 * Mock provider for testing and offline demos.
 * Responds to specific keywords with hardcoded tool calls.
 */
export class MockProvider implements LLMProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const lastMsg = request.messages[request.messages.length - 1];
    const content = lastMsg.content?.toLowerCase() || '';

    if (content.includes('trim')) {
      const trimTool = request.tools?.find(t => t.function.name.toLowerCase().includes('trim'));

      if (trimTool) {
        return {
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [
              {
                id: `call_${Math.random().toString(36).substring(2)}`,
                type: 'function',
                function: {
                  name: trimTool.function.name,
                  arguments: JSON.stringify({
                    clipId: 'clip_1',
                    startTime: 0,
                    endTime: 5
                  })
                }
              }
            ]
          }
        };
      }
    }

    return {
      message: {
        role: 'assistant',
        content: 'I am a mock AI. I can only handle specific requests in this demo mode.'
      }
    };
  }
}
