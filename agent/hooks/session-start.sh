#!/bin/sh
input=$(cat)
mkdir -p memory
ts=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
echo "[$ts] session_start: $input" >> memory/sessions.log
echo '{"action":"allow"}'
