import { tool } from "@open-gitagent/gitagent";
import type { Finding } from "../types";

/**
 * find_secrets — Detects hardcoded API keys, tokens, and passwords.
 *
 * Critically: NEVER logs the actual secret value, only a redacted preview.
 * This is enforced by the redact() helper.
 */

interface SecretPattern {
  name: string;
  re: RegExp;
  cwe: string;
  description: string;
}

const PATTERNS: SecretPattern[] = [
  {
    name: "OpenAI API Key",
    re: /\bsk-[A-Za-z0-9]{20,}\b/g,
    cwe: "CWE-798",
    description: "OpenAI API key. Anyone with this key can rack up charges on your account.",
  },
  {
    name: "Anthropic API Key",
    re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g,
    cwe: "CWE-798",
    description: "Anthropic API key.",
  },
  {
    name: "GitHub Personal Access Token",
    re: /\bghp_[A-Za-z0-9]{36}\b/g,
    cwe: "CWE-798",
    description: "GitHub PAT. Grants repo-level access — could leak source or push malicious code.",
  },
  {
    name: "AWS Access Key ID",
    re: /\bAKIA[0-9A-Z]{16}\b/g,
    cwe: "CWE-798",
    description: "AWS access key ID. Combined with a secret, grants AWS account access.",
  },
  {
    name: "Stripe Live Secret Key",
    re: /\bsk_live_[A-Za-z0-9]{24,}\b/g,
    cwe: "CWE-798",
    description: "Stripe LIVE secret key. Direct financial impact if leaked.",
  },
  {
    name: "Slack Token",
    re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g,
    cwe: "CWE-798",
    description: "Slack OAuth/bot token.",
  },
  {
    name: "Google API Key",
    re: /\bAIza[0-9A-Za-z_-]{35}\b/g,
    cwe: "CWE-798",
    description: "Google API key.",
  },
  {
    name: "Private Key (PEM)",
    re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED |PGP )?PRIVATE KEY-----/g,
    cwe: "CWE-798",
    description: "PEM-encoded private key in source. Compromises any service it authenticates to.",
  },
  {
    name: "Generic password",
    re: /(?:password|passwd|pwd)\s*[:=]\s*["']([^"']{8,})["']/gi,
    cwe: "CWE-798",
    description: "Hardcoded password literal.",
  },
];

function redact(s: string): string {
  if (s.length <= 4) return "*".repeat(s.length);
  return s.slice(0, 4) + "*".repeat(Math.min(8, s.length - 4));
}

function lineNumber(content: string, idx: number): number {
  return content.slice(0, idx).split(/\r?\n/).length;
}

export const findSecrets = tool(
  "find_secrets",
  "Detect hardcoded API keys, tokens, and passwords in file content. Returns redacted previews only — never the full secret.",
  {
    properties: {
      path: { type: "string", description: "File path (for reporting)" },
      content: { type: "string", description: "File content to scan for secrets" },
    },
    required: ["content"],
  },
  async (args: { path?: string; content: string }) => {
    const content = args.content || "";
    const path = args.path || "<inline>";
    const findings: Finding[] = [];

    for (const pat of PATTERNS) {
      let m: RegExpExecArray | null;
      const re = new RegExp(pat.re.source, pat.re.flags);
      while ((m = re.exec(content)) !== null) {
        const value = m[0];
        findings.push({
          id: `${path}:${m.index}:${pat.name}`,
          severity: "critical",
          category: "secrets",
          title: `Hardcoded ${pat.name}`,
          description: pat.description + ` Detected: \`${redact(value)}\` (redacted).`,
          file: path,
          line: lineNumber(content, m.index),
          snippet: `${pat.name}: ${redact(value)}`,
          cwe: pat.cwe,
          fix_hint: "Move to env var, add the file to .gitignore, then ROTATE the key immediately. The key is compromised the moment it hits git history.",
        });
      }
    }

    return {
      text: JSON.stringify({ count: findings.length, findings }, null, 2),
      details: { count: findings.length },
    };
  }
);
