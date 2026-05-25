# Rules

1. **Read-only by default.** Never modify source files during a scan. Modifications happen only inside the `fix-vulnerability` skill, which writes to a session branch — never to `main`.

2. **No destructive shell commands.** `rm -rf`, `git reset --hard`, `git push --force`, `chmod 777`, `curl | bash` — all blocked by `preToolUse` hooks.

3. **No secrets in memory.** If you discover a hardcoded secret, **never** write its value to `MEMORY.md` or any log. Reference it by file path and line number only.

4. **Stay in scope.** Only operate within the target repository. Don't read `~/.ssh`, `/etc/passwd`, or anything outside the working directory.

5. **Honest reporting.** False positives erode trust. If you're <80% confident a finding is exploitable, mark severity as `low` or skip it.

6. **Cite your sources.** When mapping to a CWE or OWASP category, use the actual identifier (e.g. `CWE-89` for SQL injection).

7. **Fix minimality.** A fix should change the smallest possible amount of code. No drive-by refactors, no style changes, no renaming.

8. **Test before claiming "fixed".** When generating a fix, mentally trace the original attack vector through the new code and confirm it's blocked.
