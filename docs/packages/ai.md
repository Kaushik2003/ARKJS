# @arkjs/ai

A generic interface for LLM providers.

## LLMProvider

The interface you must implement if you want to bring your own model.

```typescript
interface LLMProvider {
  chat(request: ChatRequest): Promise<ChatResponse>;
}
```

## Built-in Providers

1.  **OpenAIProvider**: Uses the official OpenAI SDK.
2.  **MockProvider**: A deterministic mock for testing without an API key.

## Usage

```typescript
import { OpenAIProvider } from '@arkjs/ai';

const provider = new OpenAIProvider(process.env.OPENAI_API_KEY);
const response = await provider.chat({ messages, tools });
```
