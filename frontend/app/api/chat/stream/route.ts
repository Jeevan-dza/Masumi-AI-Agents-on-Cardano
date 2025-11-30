import { NextResponse } from "next/server";

type ChatRequest = {
  prompt: string;
  additionalContext?: string;
  structuredContext?: string;
  structuredIsJSON?: boolean;
};

async function callPythonBackendStream(
  message: string
): Promise<ReadableStream> {
  const res = await fetch("http://localhost:8000/chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Python backend error: ${res.status} ${text}`);
  }

  return res.body!;
}

export async function POST(request: Request) {
  try {
    const data: ChatRequest = await request.json();

    const systemParts: string[] = [
      "You are Masumi AI, a helpful Cardano assistant. Provide concise, actionable answers and reference user-provided context when available.",
    ];

    if (data.additionalContext)
      systemParts.push(`Additional Context: ${data.additionalContext}`);
    if (data.structuredContext)
      systemParts.push(`Structured Context: ${data.structuredContext}`);

    const systemPrompt = systemParts.join("\n\n");

    // Try calling Python backend with streaming
    try {
      const fullMessage = `${systemPrompt}\n\nUser: ${data.prompt}`;
      const stream = await callPythonBackendStream(fullMessage);

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    } catch (e) {
      // Log error for debugging and return a graceful fallback
      console.error(
        "Python backend streaming call failed:",
        (e as Error).message
      );
      const mock = `Mock response: I received your prompt and the provided context. Answer: (this is a fallback reply because the Python backend is not available).`;
      return NextResponse.json({
        content: mock,
        text: mock,
        live: false,
        verified: false,
        zkProtected: false,
        txHash: null,
        proofHash: null,
        adaCost: 0,
        error: (e as Error).message,
      });
    }
  } catch (err) {
    return NextResponse.json(
      { error: `Invalid request: ${(err as Error).message}` },
      { status: 400 }
    );
  }
}
