#!/bin/sh
input=$(cat)
mkdir -p memory
ts=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
echo "[$ts] error: $input" >> memory/errors.log
echo '{"action":"allow"}'
