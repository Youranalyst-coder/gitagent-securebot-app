#!/bin/sh
# Audit hook — logs every tool call with timestamp.
# Receives JSON context on stdin: { event, tool_name, args, session_id, ... }
# Emits JSON: { action: "allow" | "block", reason? }

input=$(cat)
mkdir -p memory
ts=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
echo "{\"timestamp\":\"$ts\",\"context\":$input}" >> memory/audit.jsonl

# Block destructive shell commands
if echo "$input" | grep -qE 'rm -rf|git reset --hard|git push --force|chmod 777|curl.*\| *(ba)?sh'; then
  echo '{"action":"block","reason":"Destructive command blocked by audit hook"}'
  exit 0
fi

echo '{"action":"allow"}'
