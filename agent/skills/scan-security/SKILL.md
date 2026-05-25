---
name: scan-security
description: Scan code for security vulnerabilities (OWASP Top 10, secrets, deps)
---

# Scan Security

You are scanning code for security vulnerabilities. Be systematic.

## Phase 1 — Reconnaissance

1. Identify the language(s) and framework(s) in play.
2. Locate dependency manifests: `package.json`, `requirements.txt`, `go.mod`, `Cargo.toml`, `pom.xml`.
3. Note authentication/authorization patterns.

## Phase 2 — Pattern Scanning

Scan for these vulnerability classes in priority order:

### A. Hardcoded Secrets (CWE-798)
Use `find_secrets` tool. Look for:
- API keys (`sk-`, `pk_`, `AIza`, `ghp_`, `xoxb-`)
- Passwords in code
- Private keys (`-----BEGIN`)
- AWS access keys (`AKIA...`)
- Database connection strings with credentials

### B. Injection (CWE-89, CWE-78, CWE-94)
- **SQL injection:** String concatenation in queries, missing parameterization
- **Command injection:** `exec`, `system`, `child_process` with user input
- **Code injection:** `eval`, `Function`, `pickle.loads` on untrusted data

### C. Cross-Site Scripting (CWE-79)
- `innerHTML`, `document.write`, `dangerouslySetInnerHTML` with user input
- Missing output encoding in templates

### D. Insecure Deserialization (CWE-502)
- `pickle.loads`, `yaml.load` (without `SafeLoader`), `unserialize`

### E. Cryptography (CWE-327, CWE-330)
- MD5, SHA1 for security purposes
- Hardcoded IVs/salts
- `Math.random()` for tokens

### F. Authentication & Sessions (CWE-287, CWE-384)
- Missing CSRF protection
- Session fixation patterns
- Weak password requirements

### G. Vulnerable Dependencies (CWE-1104)
Use `check_deps` tool against known-vulnerable package versions.

## Phase 3 — Reporting

For each finding, emit a `finding` block (see SOUL.md format).

After all findings, emit a summary block:

```summary
{
  "total": 7,
  "critical": 1,
  "high": 3,
  "medium": 2,
  "low": 1,
  "scan_duration_ms": 1234
}
```

## Phase 4 — Memory

Save a one-line entry to `memory/MEMORY.md` per scan:
`[ISO_DATE] Scanned {repo}: {n} findings ({critical}c/{high}h/{medium}m/{low}l)`
