import { OpenAIProvider } from '@arkjs/ai';
import toolsManifest from '@/../.arkjs/tools.json';

// Simple heuristic mock LLM for demo purposes
class MockLLM {
  async chat({ messages, tools }: any) {
    const lastMsg = messages[messages.length - 1].content.toLowerCase();

    // Heuristic 1: Find Products
    if (lastMsg.includes('find') || lastMsg.includes('search') || lastMsg.includes('show me')) {
      const query = lastMsg.replace('find', '').replace('search', '').replace('show me', '').trim();
      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'CommerceActions_findProducts',
                arguments: JSON.stringify({ query: query })
              }
            }]
          }
        }]
      };
    }

    // Heuristic 2: Add to Cart
    if (lastMsg.includes('add') && lastMsg.includes('cart')) {
      // Very basic extraction
      let product = 'echo-dot';
      if (lastMsg.includes('shoe')) product = 'running-shoes';
      if (lastMsg.includes('coffee')) product = 'coffee-maker';
      if (lastMsg.includes('headset')) product = 'gaming-headset';
      if (lastMsg.includes('yoga')) product = 'yoga-mat';
      if (lastMsg.includes('harry')) product = 'harry-potter-book';

      const quantityMatch = lastMsg.match(/(\d+)/);
      const quantity = quantityMatch ? parseInt(quantityMatch[1]) : 1;

      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'CommerceActions_addToCart',
                arguments: JSON.stringify({ productId: product, quantity })
              }
            }]
          }
        }]
      };
    }

    // Heuristic 3: Remove from Cart
    if (lastMsg.includes('remove') || lastMsg.includes('delete')) {
      let product = 'echo-dot';
      if (lastMsg.includes('shoe')) product = 'running-shoes';
      if (lastMsg.includes('coffee')) product = 'coffee-maker';

      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'CommerceActions_removeFromCart',
                arguments: JSON.stringify({ productId: product })
              }
            }]
          }
        }]
      };
    }

    // Heuristic 4: Apply Coupon
    if (lastMsg.includes('coupon') || lastMsg.includes('discount')) {
      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'CommerceActions_applyCoupon',
                arguments: JSON.stringify({ code: 'SAVE20' })
              }
            }]
          }
        }]
      };
    }

    return {
      choices: [{
        message: {
          role: 'assistant',
          content: "I'm in **Mock Mode**. Try saying:\n- \"Find running shoes\"\n- \"Add 2 coffee makers to cart\"\n- \"Apply a discount coupon\""
        }
      }]
    };
  }
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;

    // Switch between Real and Mock provider
    const llm = apiKey ? new OpenAIProvider(apiKey) : new MockLLM();

    const response = await llm.chat({
      messages,
      tools: toolsManifest.tools.map(t => ({
        type: 'function',
        function: {
          name: t.id.replace(/\./g, '_'),
          description: t.description,
          parameters: t.schema
        }
      }))
    });

    return Response.json(response);

  } catch (error: any) {
    console.error('Chat Error:', error);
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
