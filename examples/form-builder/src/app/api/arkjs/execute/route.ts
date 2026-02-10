import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { toolName, input, sessionId } = body;

    console.log(`[Server] Received RPC for ${toolName}`, input);

    // In a real app, you would validate the input against the schema here.
    // You would also check permissions.

    return NextResponse.json({
        authorized: true,
        toolName,
        input,
        sessionId,
        serverTimestamp: new Date().toISOString()
    });

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
