// Shared types used by API routes and frontend.

export type Severity = "critical" | "high" | "medium" | "low";

export type Category =
  | "injection"
  | "secrets"
  | "xss"
  | "crypto"
  | "deps"
  | "auth"
  | "deserialization"
  | "misc";

export interface Finding {
  id: string;
  severity: Severity;
  category: Category;
  title: string;
  description: string;
  file: string;
  line: number;
  snippet: string;
  cwe?: string;
  fix_hint?: string;
}

export interface Fix {
  file: string;
  before: string;
  after: string;
  explanation: string;
  diff?: string;
}

export interface ScanSummary {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  scan_duration_ms: number;
}

// SSE event payload
export type StreamEvent =
  | { type: "thinking"; data: string }
  | { type: "tool_call"; data: { tool: string; args: any } }
  | { type: "tool_result"; data: { tool: string; result: string } }
  | { type: "finding"; data: Finding }
  | { type: "fix"; data: Fix }
  | { type: "summary"; data: ScanSummary }
  | { type: "cost"; data: { totalCostUsd: number; totalTokens: number } }
  | { type: "error"; data: string }
  | { type: "complete"; data: { sessionId?: string } };
