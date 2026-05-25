import { NextRequest } from "next/server";
import { runScanAgent, isDemoMode, DEMO_VULNERABLE_CODE } from "@/lib/gitagent-client";
import type { StreamEvent } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/scan
 *
 * Body: { repoUrl?: string, code?: string }
 *
 * Streams Server-Sent Events of type StreamEvent.
 * Each event is `data: ${JSON.stringify(event)}\n\n`
 */
export async function POST(req: NextRequest) {
  let body: { repoUrl?: string; code?: string } = {};
  try {
    body = await req.json();
  } catch {
    /* empty body in demo mode is fine */
  }

  const { repoUrl, code } = body;
  const codeToScan = code || DEMO_VULNERABLE_CODE;

  const prompt = repoUrl
    ? `Apply the scan-security skill to the repository at ${repoUrl}. Use find_secrets, scan_file, and check_deps tools systematically. Emit each vulnerability as a \`finding\` JSON block. End with a \`summary\` block.`
    : `Apply the scan-security skill to this code:\n\n\`\`\`\n${codeToScan}\n\`\`\`\n\nUse the scan_file and find_secrets tools. Emit each vulnerability as a \`finding\` JSON block, then a \`summary\` block.`;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: StreamEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        // Initial status event
        send({
          type: "thinking",
          data: isDemoMode()
            ? "[DEMO MODE — set OPENAI_API_KEY or LYZR_API_KEY in .env.local for live agent]\n\n"
            : `[LIVE — model: ${process.env.GITAGENT_MODEL || "auto"}]\n\n`,
        });

        for await (const event of runScanAgent({
          prompt,
          code: codeToScan,
          repoUrl,
        })) {
          send(event);
        }
      } catch (err: any) {
        send({ type: "error", data: err?.message || "Unknown error" });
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
