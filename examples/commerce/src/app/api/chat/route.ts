import { OpenAIProvider } from '@arkjs/ai';
import toolsManifest from '@/../.arkjs/tools.json';

// Simple heuristic mock LLM for demo purposes
class MockLLM {
  async chat({ messages, tools }: any) {
    const lastMsg = messages[messages.length - 1].content.toLowerCase();

    // Heuristic 1: Find Products
    // Trigger on "find", "search", "show me", "browse", "look for"
    if (lastMsg.includes('find') || lastMsg.includes('search') || lastMsg.includes('show') || lastMsg.includes('look') || lastMsg.includes('browse')) {
      const query = lastMsg
        .replace(/find|search|show me|look for|browse/g, '')
        .replace(/\bme\b/g, '')
        .replace(/\bfor\b/g, '')
        .trim();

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
    // Trigger on "add", "buy", "purchase", "get" (and optionally "cart")
    if ((lastMsg.includes('add') || lastMsg.includes('buy') || lastMsg.includes('purchase') || lastMsg.includes('get'))) {
      // Basic extraction
      let product = 'echo-dot';
      if (lastMsg.includes('shoe') || lastMsg.includes('sneaker')) product = 'running-shoes';
      if (lastMsg.includes('coffee') || lastMsg.includes('maker') || lastMsg.includes('keurig')) product = 'coffee-maker';
      if (lastMsg.includes('headset') || lastMsg.includes('headphones')) product = 'gaming-headset';
      if (lastMsg.includes('yoga') || lastMsg.includes('mat')) product = 'yoga-mat';
      if (lastMsg.includes('harry') || lastMsg.includes('book') || lastMsg.includes('potter')) product = 'harry-potter-book';

      // Look for numbers like "2" or "two" (simplified)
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
    if (lastMsg.includes('remove') || lastMsg.includes('delete') || lastMsg.includes('drop')) {
      let product = 'echo-dot';
      if (lastMsg.includes('shoe')) product = 'running-shoes';
      if (lastMsg.includes('coffee')) product = 'coffee-maker';
      if (lastMsg.includes('headset')) product = 'gaming-headset';
      if (lastMsg.includes('yoga')) product = 'yoga-mat';
      if (lastMsg.includes('harry')) product = 'harry-potter-book';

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
    if (lastMsg.includes('coupon') || lastMsg.includes('discount') || lastMsg.includes('promo') || lastMsg.includes('code')) {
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

    // No match
    return {
      choices: [{
        message: {
          role: 'assistant',
          content: "I'm in **Mock Mode**. Try simpler commands like:\n- \"Find running shoes\"\n- \"Buy 2 coffee makers\"\n- \"Do you have a discount code?\""
        }
      }]
    };
  }
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    console.log('[API] Chat request received:', messages.length, 'messages');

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
