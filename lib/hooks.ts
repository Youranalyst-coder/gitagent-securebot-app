/**
 * Programmatic GitAgent hooks.
 *
 * preToolUse — gates and audits every tool invocation.
 * onError    — graceful error handling.
 * postResponse — non-blocking, used for telemetry.
 */

const DESTRUCTIVE = [
  /\brm\s+-rf\b/,
  /git\s+reset\s+--hard/,
  /git\s+push\s+--force/,
  /chmod\s+777/,
  /curl[^|]*\|\s*(ba)?sh/,
  /:\(\)\s*\{.*:\|\:&\s*\}/, // fork bomb
];

export interface AuditEntry {
  ts: string;
  tool: string;
  args: any;
  action: "allow" | "block" | "modify";
  reason?: string;
}

export const auditLog: AuditEntry[] = [];

export function buildHooks(opts: {
  onAudit?: (entry: AuditEntry) => void;
  onError?: (msg: string) => void;
}) {
  return {
    preToolUse: async (ctx: any) => {
      const argsJson = JSON.stringify(ctx.args || {});
      const cmd = ctx.args?.command || "";

      // Block destructive shell commands
      if (ctx.toolName === "cli" || ctx.toolName === "bash") {
        for (const re of DESTRUCTIVE) {
          if (re.test(cmd)) {
            const entry: AuditEntry = {
              ts: new Date().toISOString(),
              tool: ctx.toolName,
              args: ctx.args,
              action: "block",
              reason: `Destructive pattern matched: ${re.source}`,
            };
            auditLog.push(entry);
            opts.onAudit?.(entry);
            return { action: "block", reason: entry.reason };
          }
        }
      }

      // Block writes outside cwd
      if (ctx.toolName === "write" && typeof ctx.args?.path === "string") {
        if (ctx.args.path.startsWith("/etc") || ctx.args.path.startsWith("~/.ssh")) {
          const entry: AuditEntry = {
            ts: new Date().toISOString(),
            tool: ctx.toolName,
            args: ctx.args,
            action: "block",
            reason: "Write outside permitted scope",
          };
          auditLog.push(entry);
          opts.onAudit?.(entry);
          return { action: "block", reason: entry.reason };
        }
      }

      const entry: AuditEntry = {
        ts: new Date().toISOString(),
        tool: ctx.toolName,
        args: ctx.args,
        action: "allow",
      };
      auditLog.push(entry);
      opts.onAudit?.(entry);
      return { action: "allow" };
    },

    onError: async (ctx: any) => {
      opts.onError?.(ctx.error || "unknown error");
    },

    postResponse: async (_ctx: any) => {
      // No-op; could emit telemetry here.
    },
  };
}
