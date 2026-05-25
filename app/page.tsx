import ScanInput from "./components/ScanInput";

const FEATURES = [
  {
    icon: "🔍",
    title: "Multi-Agent Pipeline",
    desc: "Two specialized GitAgent agents — Scanner and Fixer — chained via a workflow YAML. Each one a real git-committable agent repo.",
  },
  {
    icon: "🛠",
    title: "Custom Tools & Hooks",
    desc: "scan_file, find_secrets, check_deps, generate_fix. A preToolUse hook gates destructive shell commands; an audit log captures every call.",
  },
  {
    icon: "⚡",
    title: "Real-time Streaming",
    desc: "Watch the agent think, call tools, and emit findings live via SSE. No waiting for a final report — you see the reasoning unfold.",
  },
  {
    icon: "🩹",
    title: "Autonomous Auto-Fix",
    desc: "One click on any finding spins up the Fixer Agent. Canonical patches per CWE — SQL injection → parameterized query, weak crypto → SHA-256, etc.",
  },
  {
    icon: "🧠",
    title: "Git-Native Memory",
    desc: "Every scan appends to memory/MEMORY.md and is committed. The agent's history is its memory — diff it, fork it, branch it.",
  },
  {
    icon: "🔐",
    title: "Compliance-Aware",
    desc: "agent.yaml declares risk_level: high and audit_logging: true. Findings reference real CWE IDs — security-team-ready by default.",
  },
];

const VULN_CATEGORIES = [
  { color: "bg-accent-red/15 text-accent-red border-accent-red/40", label: "SQL Injection (CWE-89)" },
  { color: "bg-accent-red/15 text-accent-red border-accent-red/40", label: "Command Injection (CWE-78)" },
  { color: "bg-accent-red/15 text-accent-red border-accent-red/40", label: "Hardcoded Secrets (CWE-798)" },
  { color: "bg-accent-orange/15 text-accent-orange border-accent-orange/40", label: "DOM XSS (CWE-79)" },
  { color: "bg-accent-orange/15 text-accent-orange border-accent-orange/40", label: "Weak Crypto (CWE-327)" },
  { color: "bg-accent-orange/15 text-accent-orange border-accent-orange/40", label: "Insecure Random (CWE-338)" },
  { color: "bg-accent-blue/15 text-accent-blue border-accent-blue/40", label: "Vulnerable Deps (CWE-1104)" },
  { color: "bg-accent-blue/15 text-accent-blue border-accent-blue/40", label: "Unsafe Deserialization (CWE-502)" },
];

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-6 pt-16 pb-20">
      {/* Hero */}
      <section className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-dark-600 bg-dark-800 text-xs text-[#8b949e] mb-6">
          <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse-glow" />
          Live · Built on GitAgent SDK
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-5 bg-gradient-to-br from-white via-white to-[#8b949e] bg-clip-text text-transparent">
          Your codebase has bugs.
          <br />
          <span className="bg-gradient-to-r from-accent-blue to-accent-purple bg-clip-text text-transparent">
            SecureBot finds them. And fixes them.
          </span>
        </h1>
        <p className="text-lg text-[#8b949e] max-w-2xl mx-auto mb-10 leading-relaxed">
          An autonomous security agent that scans repositories for OWASP Top 10
          vulnerabilities, hardcoded secrets, and known CVEs — then writes the
          patches itself. Powered by{" "}
          <a
            href="https://github.com/open-gitagent/gitagent"
            className="text-accent-blue hover:underline"
          >
            GitAgent
          </a>
          's git-native agent runtime.
        </p>
        <ScanInput />
      </section>

      {/* What it catches */}
      <section className="mb-16">
        <div className="text-center mb-6">
          <div className="text-xs uppercase tracking-widest text-[#8b949e] mb-2">
            Catches
          </div>
          <div className="text-2xl font-semibold">
            Real vulnerabilities. Real CWE IDs. Real fixes.
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {VULN_CATEGORIES.map((c) => (
            <span
              key={c.label}
              className={`px-3 py-1.5 rounded-full text-xs font-mono border ${c.color}`}
            >
              {c.label}
            </span>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="mb-16">
        <div className="grid md:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-dark-800/40 border border-dark-700 rounded-xl p-5 hover:border-dark-600 transition"
            >
              <div className="text-2xl mb-2">{f.icon}</div>
              <div className="font-semibold mb-1.5">{f.title}</div>
              <p className="text-sm text-[#8b949e] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mb-16">
        <div className="text-center mb-6">
          <div className="text-xs uppercase tracking-widest text-[#8b949e] mb-2">
            How it works
          </div>
          <div className="text-2xl font-semibold">Two agents. One mission.</div>
        </div>
        <div className="bg-dark-800/40 border border-dark-700 rounded-xl p-6 font-mono text-sm overflow-x-auto">
          <pre className="text-[#8b949e]">
{`User submits repo URL
        │
        ▼
  ┌─────────────────────────┐         ┌──────────────────────────────────┐
  │ POST /api/scan          │ ──SSE──▶│ Frontend (live thinking + cards) │
  └─────────────────────────┘         └──────────────────────────────────┘
        │
        ▼
  GitAgent SDK query()
        │
        ├── tools: scan_file, find_secrets, check_deps
        ├── hooks: preToolUse (audit + block), onError
        └── agent: securebot/  (SOUL.md · RULES.md · skills/ · memory/)
        │
        ▼
  Findings stream back as `+'`'+`finding`+'`'+` JSON blocks

User clicks "Fix"
        │
        ▼
  POST /api/fix → Fixer Agent → generate_fix tool → `+'`'+`fix`+'`'+` block`}
          </pre>
        </div>
      </section>

      <div className="text-center text-sm text-[#8b949e]">
        Built in a few hours for the Lzyr Builder Challenge ·{" "}
        <a
          href="https://github.com/Youranalyst-coder/gitagent-securebot"
          className="text-accent-blue hover:underline"
        >
          View source
        </a>
      </div>
    </div>
  );
}
