import { tool } from "@open-gitagent/gitagent";
import type { Finding, Severity, Category } from "../types";

/**
 * scan_file — Pattern-based static analysis tool the agent can call.
 *
 * The agent passes file content; we run a fast regex sweep for common
 * vulnerability classes. Returns structured JSON findings the agent can
 * combine with its own LLM reasoning before emitting `finding` blocks.
 *
 * This is the "fast path" — cheap, deterministic, runs locally. The LLM
 * uses these as anchors for deeper analysis.
 */

interface PatternRule {
  re: RegExp;
  severity: Severity;
  category: Category;
  title: string;
  cwe: string;
  description: string;
  fix_hint: string;
}

const RULES: PatternRule[] = [
  // ─── Injection ───────────────────────────────────────────────
  {
    re: /(?:exec|execSync|spawnSync)\s*\(\s*[`"'][^`"']*\$\{[^}]+\}/,
    severity: "critical",
    category: "injection",
    title: "Command injection via template string in exec()",
    cwe: "CWE-78",
    description: "User input flows into shell command with string interpolation. An attacker can chain commands with `;`, `&&`, or `|`.",
    fix_hint: "Use spawn() with an argument array, never a shell string.",
  },
  {
    re: /(?:query|execute)\s*\(\s*[`"'][^`"']*\$\{[^}]+\}[^`"']*[`"']\s*\)/,
    severity: "critical",
    category: "injection",
    title: "SQL injection via string interpolation",
    cwe: "CWE-89",
    description: "User-controlled value concatenated directly into a SQL query. Attacker can break out and execute arbitrary SQL.",
    fix_hint: "Use parameterized queries with ? placeholders or named bindings.",
  },
  {
    re: /\beval\s*\(/,
    severity: "high",
    category: "injection",
    title: "Use of eval() — code injection risk",
    cwe: "CWE-94",
    description: "eval() executes arbitrary code. If any part of its argument is user-controlled, this is RCE.",
    fix_hint: "Use JSON.parse, a math expression library, or a safe AST parser.",
  },
  // ─── Crypto ──────────────────────────────────────────────────
  {
    re: /createHash\s*\(\s*['"](?:md5|sha1)['"]/i,
    severity: "medium",
    category: "crypto",
    title: "Weak hash algorithm (MD5/SHA1)",
    cwe: "CWE-327",
    description: "MD5 and SHA1 are cryptographically broken. Collisions can be generated trivially.",
    fix_hint: "Use SHA-256 or SHA-512 for hashing; use bcrypt/argon2 for passwords.",
  },
  {
    re: /Math\.random\s*\(\s*\)[\s\S]{0,80}(?:token|secret|nonce|password|salt|key)/i,
    severity: "high",
    category: "crypto",
    title: "Math.random() used for security-sensitive value",
    cwe: "CWE-338",
    description: "Math.random() is not cryptographically secure. Predictable output enables session hijacking.",
    fix_hint: "Use crypto.randomBytes(32).toString('hex') for tokens.",
  },
  // ─── XSS ─────────────────────────────────────────────────────
  {
    re: /\.innerHTML\s*=\s*[^;]*(?:req\.|input|user|params|query)/i,
    severity: "high",
    category: "xss",
    title: "DOM XSS via innerHTML",
    cwe: "CWE-79",
    description: "Untrusted input written to .innerHTML executes any embedded <script> or event handler.",
    fix_hint: "Use .textContent for plain text, or DOMPurify.sanitize() for HTML.",
  },
  {
    re: /dangerouslySetInnerHTML\s*=\s*\{\s*\{\s*__html\s*:\s*[^}]*(?:props|state|input|user)/i,
    severity: "high",
    category: "xss",
    title: "React XSS via dangerouslySetInnerHTML",
    cwe: "CWE-79",
    description: "User-derived data injected as raw HTML in React.",
    fix_hint: "Render as a string child, or sanitize with DOMPurify before injection.",
  },
  // ─── Deserialization ─────────────────────────────────────────
  {
    re: /pickle\.loads?\s*\(/,
    severity: "critical",
    category: "deserialization",
    title: "Unsafe pickle deserialization",
    cwe: "CWE-502",
    description: "pickle.loads on untrusted data is RCE. Pickle is a code-execution format.",
    fix_hint: "Use JSON, or a typed schema like protobuf/msgpack.",
  },
  {
    re: /yaml\.load\s*\([^)]*\)(?!\s*,\s*Loader\s*=\s*yaml\.SafeLoader)/,
    severity: "high",
    category: "deserialization",
    title: "Unsafe yaml.load()",
    cwe: "CWE-502",
    description: "yaml.load() without SafeLoader can instantiate arbitrary Python classes.",
    fix_hint: "Use yaml.safe_load() or yaml.load(..., Loader=yaml.SafeLoader).",
  },
  // ─── Auth ────────────────────────────────────────────────────
  {
    re: /(?:csrf|csrfToken)\s*:\s*false/i,
    severity: "high",
    category: "auth",
    title: "CSRF protection disabled",
    cwe: "CWE-352",
    description: "Disabling CSRF allows attackers to perform actions on behalf of authenticated users.",
    fix_hint: "Enable CSRF middleware and include the token on state-changing forms.",
  },
];

function lineNumber(content: string, idx: number): number {
  return content.slice(0, idx).split(/\r?\n/).length;
}

function snippet(content: string, idx: number): string {
  const lines = content.split(/\r?\n/);
  const lineIdx = lineNumber(content, idx) - 1;
  const start = Math.max(0, lineIdx - 1);
  const end = Math.min(lines.length, lineIdx + 2);
  return lines.slice(start, end).join("\n");
}

export const scanFile = tool(
  "scan_file",
  "Scan a single file's content for security vulnerabilities using fast regex rules. Returns structured findings the agent can refine with deeper analysis.",
  {
    properties: {
      path: { type: "string", description: "Path of the file (for reporting)" },
      content: { type: "string", description: "File content to scan" },
    },
    required: ["content"],
  },
  async (args: { path?: string; content: string }) => {
    const findings: Finding[] = [];
    const content = args.content || "";
    const path = args.path || "<inline>";

    for (const rule of RULES) {
      let match: RegExpExecArray | null;
      const re = new RegExp(rule.re.source, rule.re.flags.includes("g") ? rule.re.flags : rule.re.flags + "g");
      while ((match = re.exec(content)) !== null) {
        findings.push({
          id: `${path}:${match.index}:${rule.cwe}`,
          severity: rule.severity,
          category: rule.category,
          title: rule.title,
          description: rule.description,
          file: path,
          line: lineNumber(content, match.index),
          snippet: snippet(content, match.index),
          cwe: rule.cwe,
          fix_hint: rule.fix_hint,
        });
      }
    }

    return {
      text: JSON.stringify({ count: findings.length, findings }, null, 2),
      details: { count: findings.length },
    };
  }
);
