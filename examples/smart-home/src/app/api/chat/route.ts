import { OpenAIProvider } from '@arkjs/ai';
import toolsManifest from '@/../../.arkjs/tools.json';

// Simple heuristic mock LLM for demo purposes
class MockLLM {
  async chat({ messages, tools }: any) {
    const lastMsg = messages[messages.length - 1].content.toLowerCase();

    // Heuristic 1: Turn on lights
    if (lastMsg.includes('turn on') || lastMsg.includes('lights on')) {
      const room = ['kitchen', 'living_room', 'bedroom', 'office'].find(r => lastMsg.includes(r.replace('_', ' '))) || 'living_room';
      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'SmartHomeActions_controlLights',
                arguments: JSON.stringify({ roomId: room, state: true, brightness: 100 })
              }
            }]
          }
        }]
      };
    }

    // Heuristic 2: Turn off lights
    if (lastMsg.includes('turn off') || lastMsg.includes('lights off')) {
      const room = ['kitchen', 'living_room', 'bedroom', 'office'].find(r => lastMsg.includes(r.replace('_', ' '))) || 'living_room';
      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'SmartHomeActions_controlLights',
                arguments: JSON.stringify({ roomId: room, state: false })
              }
            }]
          }
        }]
      };
    }

    // Heuristic 3: Thermostat
    if (lastMsg.includes('temp') || lastMsg.includes('heat') || lastMsg.includes('cool')) {
      const tempMatch = lastMsg.match(/(\d{2})/);
      const targetTemp = tempMatch ? parseInt(tempMatch[1]) : 72;
      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'SmartHomeActions_manageThermostat',
                arguments: JSON.stringify({ targetTemp, mode: 'heat' })
              }
            }]
          }
        }]
      };
    }

    // Heuristic 4: Security
    if (lastMsg.includes('lock') || lastMsg.includes('secure') || lastMsg.includes('arm')) {
      return {
        choices: [{
          message: {
            role: 'assistant',
            content: null,
            tool_calls: [{
              id: 'call_' + Math.random().toString(36).substring(7),
              type: 'function',
              function: {
                name: 'SmartHomeActions_secureHome',
                arguments: JSON.stringify({ lockDoors: true, armSystem: true, closeGarage: true })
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
          content: "I'm in **Mock Mode** (No OpenAI Key found). I can understand simple commands like:\n- \"Turn on kitchen lights\"\n- \"Set temp to 72\"\n- \"Secure the house\""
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
    // Return a structured error response that the frontend can handle safely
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
