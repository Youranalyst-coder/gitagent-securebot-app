#!/bin/sh
# Read JSON args from stdin, scan content for secret patterns, return JSON results.
# Patterns based on TruffleHog / GitGuardian common signatures.

input=$(cat)
content=$(echo "$input" | python -c "import sys,json; print(json.load(sys.stdin).get('content',''))" 2>/dev/null)

# Output a JSON array of matches
echo "$content" | python <<'EOF'
import re, sys, json
content = sys.stdin.read()
patterns = [
    ("openai_api_key", r"sk-[A-Za-z0-9]{20,}"),
    ("anthropic_api_key", r"sk-ant-[A-Za-z0-9_-]{20,}"),
    ("github_pat", r"ghp_[A-Za-z0-9]{36}"),
    ("aws_access_key", r"AKIA[0-9A-Z]{16}"),
    ("stripe_secret", r"sk_live_[A-Za-z0-9]{24,}"),
    ("slack_token", r"xox[baprs]-[A-Za-z0-9-]{10,}"),
    ("google_api_key", r"AIza[0-9A-Za-z_-]{35}"),
    ("private_key", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    ("jwt", r"eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+"),
    ("generic_password", r"(?i)password\s*[:=]\s*['\"][^'\"]{8,}['\"]"),
]
findings = []
for name, pat in patterns:
    for m in re.finditer(pat, content):
        line = content[:m.start()].count("\n") + 1
        findings.append({"type": name, "line": line, "match_preview": m.group(0)[:8] + "..."})
print(json.dumps({"count": len(findings), "findings": findings}))
EOF
