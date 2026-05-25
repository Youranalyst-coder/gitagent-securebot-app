import { NextRequest } from "next/server";
import { runFixAgent } from "@/lib/gitagent-client";
import type { StreamEvent, Finding } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/fix
 *
 * Body: { finding: Finding }
 *
 * Streams SSE events including the final `fix` block.
 */
export async function POST(req: NextRequest) {
  let body: { finding?: Finding } = {};
  try {
    body = await req.json();
  } catch {
    return new Response("Invalid JSON body", { status: 400 });
  }

  if (!body.finding) {
    return new Response("Missing 'finding' in request body", { status: 400 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        for await (const event of runFixAgent({ finding: body.finding! })) {
          send(event);
        }
      } catch (err: any) {
        send({ type: "error", data: err?.message || "Unknown fix error" });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
