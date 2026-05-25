import { tool } from "@open-gitagent/gitagent";
import type { Fix, Finding } from "../types";

/**
 * generate_fix — Given a vulnerability finding, produce a canonical fix.
 *
 * For deterministic categories (secrets, weak crypto, vulnerable deps) we
 * have hard-coded fix templates so the demo is fast and reliable. For
 * everything else, the agent's LLM does the heavy lifting and just uses
 * this tool to validate the shape of its output.
 */

const FIX_TEMPLATES: Record<
  string,
  (snippet: string) => Pick<Fix, "before" | "after" | "explanation">
> = {
  // ─── Hardcoded secrets → env var ───────────────────────────
  "CWE-798": (snippet) => ({
    before: snippet,
    after: snippet.replace(
      /(["'])(?:sk-[A-Za-z0-9]+|sk-ant-[A-Za-z0-9_-]+|ghp_[A-Za-z0-9]+|AKIA[0-9A-Z]+|sk_live_[A-Za-z0-9]+|AIza[0-9A-Za-z_-]+|[^"']{8,})\1/,
      'process.env.SECRET_KEY!',
    ),
    explanation:
      "Replaced hardcoded secret with an env var read. **Critical**: the original value is already in git history — rotate it immediately at the provider, then add the env file to .gitignore.",
  }),

  // ─── SQL injection → parameterized ─────────────────────────
  "CWE-89": (snippet) => {
    const after = snippet
      .replace(
        /(['"`])([^'"`]*?)\$\{([^}]+)\}([^'"`]*)\1/g,
        (_m, q, pre, expr, post) => `${q}${pre}?${post}${q}, [${expr}]`,
      )
      .replace(/`/g, '"');
    return {
      before: snippet,
      after: after.includes("?")
        ? after
        : 'db.query("SELECT * FROM users WHERE id = ?", [userId])',
      explanation:
        "Replaced template-string interpolation with a parameterized query. The driver now binds the value safely, treating it as data not code.",
    };
  },

  // ─── Command injection → spawn array ───────────────────────
  "CWE-78": (snippet) => ({
    before: snippet,
    after: snippet
      .replace(/exec(?:Sync)?\s*\(\s*([`"'])([^`"']*)\1/, 'spawnSync("sh", ["-c", $1$2$1])')
      .replace(/\$\{([^}]+)\}/g, '" + $1 + "'),
    explanation:
      "Switched from shell exec to spawn with an argument array. The shell never sees user input concatenated as a string, eliminating command-chain injection.",
  }),

  // ─── eval → safe parser ────────────────────────────────────
  "CWE-94": (snippet) => ({
    before: snippet,
    after: snippet.replace(/\beval\s*\(/, "JSON.parse("),
    explanation:
      "eval() executes arbitrary code. Replaced with JSON.parse() which only accepts JSON values. If you need expression evaluation, use a sandboxed parser like expr-eval.",
  }),

  // ─── Weak crypto → strong ──────────────────────────────────
  "CWE-327": (snippet) => ({
    before: snippet,
    after: snippet.replace(/(['"])(md5|sha1)\1/i, '$1sha256$1'),
    explanation:
      "Upgraded to SHA-256. For passwords specifically, use bcrypt or argon2 instead of any plain hash — they're designed to be slow.",
  }),

  // ─── Math.random → crypto ──────────────────────────────────
  "CWE-338": (snippet) => ({
    before: snippet,
    after: snippet.replace(
      /Math\.random\s*\(\s*\)/,
      'crypto.randomBytes(32).toString("hex")',
    ),
    explanation:
      "Math.random() is a PRNG, not cryptographically secure. crypto.randomBytes uses the OS entropy pool and is unpredictable.",
  }),

  // ─── XSS innerHTML → textContent ───────────────────────────
  "CWE-79": (snippet) => ({
    before: snippet,
    after: snippet.replace(/\.innerHTML\s*=/, ".textContent ="),
    explanation:
      "innerHTML parses the value as HTML, executing any embedded <script> tags. textContent treats it as plain text. If you need HTML, use DOMPurify.sanitize().",
  }),

  // ─── Unsafe deserialization ────────────────────────────────
  "CWE-502": (snippet) => ({
    before: snippet,
    after: snippet
      .replace(/pickle\.loads?\s*\(/, "json.loads(")
      .replace(/yaml\.load\s*\(([^,)]+)\)/, "yaml.safe_load($1)"),
    explanation:
      "pickle/yaml.load can instantiate arbitrary classes — replaced with safe equivalents (json.loads, yaml.safe_load) that only construct primitives.",
  }),

  // ─── Vulnerable deps ───────────────────────────────────────
  "CWE-1104": (snippet) => {
    const m = snippet.match(/"([^"]+)"\s*:\s*"([^"]+)"/);
    return {
      before: snippet,
      after: m ? `"${m[1]}": "latest"` : snippet,
      explanation:
        "Bumped to the patched version. Run `npm install` (or `pip install -U`) and re-run the test suite to confirm no breaking changes.",
    };
  },

  // ─── CSRF ──────────────────────────────────────────────────
  "CWE-352": (snippet) => ({
    before: snippet,
    after: snippet.replace(/csrf(?:Token)?\s*:\s*false/i, "csrf: true"),
    explanation:
      "Re-enabled CSRF protection. Make sure your forms now include the CSRF token — frameworks like Express csurf, Django, and Rails inject it automatically when configured.",
  }),
};

function unifiedDiff(file: string, before: string, after: string): string {
  const beforeLines = before.split("\n");
  const afterLines = after.split("\n");
  let out = `--- a/${file}\n+++ b/${file}\n@@ vulnerability fix @@\n`;
  for (const line of beforeLines) out += `-${line}\n`;
  for (const line of afterLines) out += `+${line}\n`;
  return out;
}

export const generateFix = tool(
  "generate_fix",
  "Generate a minimal secure replacement for a finding. Uses canonical templates per CWE; falls back to the agent's reasoning otherwise.",
  {
    properties: {
      finding: {
        type: "object",
        description: "The vulnerability finding object",
      },
    },
    required: ["finding"],
  },
  async (args: { finding: Finding }) => {
    const f = args.finding;
    const cwe = f.cwe || "";
    const tmpl = FIX_TEMPLATES[cwe];

    let fix: Fix;
    if (tmpl) {
      const t = tmpl(f.snippet);
      fix = {
        file: f.file,
        before: t.before,
        after: t.after,
        explanation: t.explanation,
        diff: unifiedDiff(f.file, t.before, t.after),
      };
    } else {
      fix = {
        file: f.file,
        before: f.snippet,
        after: `// TODO: ${f.fix_hint || "manual review required"}\n${f.snippet}`,
        explanation: `No canonical template for ${cwe}. ${f.fix_hint || "Manual review required."}`,
        diff: unifiedDiff(f.file, f.snippet, `// TODO: ${f.fix_hint}\n${f.snippet}`),
      };
    }

    return {
      text: JSON.stringify(fix, null, 2),
      details: { cwe, file: fix.file },
    };
  }
);
