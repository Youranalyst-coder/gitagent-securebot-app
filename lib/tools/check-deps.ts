import { tool } from "@open-gitagent/gitagent";
import type { Finding } from "../types";

/**
 * check_deps — Checks dependency manifests against a small embedded list of
 * known-vulnerable package versions.
 *
 * In production you'd hit OSV/GHSA APIs; for the demo we ship a curated list
 * of high-impact CVEs that are great to highlight.
 */

interface VulnDep {
  name: string;
  vulnerableRange: string;
  cve: string;
  severity: "critical" | "high" | "medium" | "low";
  description: string;
  fix_hint: string;
  ecosystem: "npm" | "pypi";
}

const KNOWN_VULNS: VulnDep[] = [
  {
    name: "lodash",
    vulnerableRange: "<4.17.21",
    cve: "CVE-2021-23337",
    severity: "high",
    description: "Prototype pollution in lodash <4.17.21 (template injection).",
    fix_hint: "Bump lodash to >=4.17.21",
    ecosystem: "npm",
  },
  {
    name: "axios",
    vulnerableRange: "<0.21.2",
    cve: "CVE-2021-3749",
    severity: "high",
    description: "ReDoS in axios <0.21.2.",
    fix_hint: "Bump axios to >=0.21.2 (ideally latest 1.x).",
    ecosystem: "npm",
  },
  {
    name: "minimist",
    vulnerableRange: "<1.2.6",
    cve: "CVE-2021-44906",
    severity: "critical",
    description: "Prototype pollution in minimist <1.2.6.",
    fix_hint: "Bump minimist to >=1.2.6",
    ecosystem: "npm",
  },
  {
    name: "next",
    vulnerableRange: "<13.5.0",
    cve: "CVE-2023-46298",
    severity: "high",
    description: "Cache poisoning in Next.js <13.5.0.",
    fix_hint: "Upgrade to Next.js 14.x.",
    ecosystem: "npm",
  },
  {
    name: "express",
    vulnerableRange: "<4.19.2",
    cve: "CVE-2024-29041",
    severity: "medium",
    description: "Open redirect via malformed URLs in express <4.19.2.",
    fix_hint: "Bump express to >=4.19.2.",
    ecosystem: "npm",
  },
  {
    name: "django",
    vulnerableRange: "<4.2.7",
    cve: "CVE-2023-46695",
    severity: "high",
    description: "DoS in UsernameField in Django <4.2.7.",
    fix_hint: "Upgrade Django to >=4.2.7.",
    ecosystem: "pypi",
  },
  {
    name: "flask",
    vulnerableRange: "<2.3.2",
    cve: "CVE-2023-30861",
    severity: "high",
    description: "Cookie disclosure in Flask <2.3.2.",
    fix_hint: "Upgrade Flask to >=2.3.2.",
    ecosystem: "pypi",
  },
  {
    name: "pyyaml",
    vulnerableRange: "<5.4",
    cve: "CVE-2020-14343",
    severity: "critical",
    description: "Arbitrary code execution via yaml.load in PyYAML <5.4.",
    fix_hint: "Upgrade PyYAML to >=5.4 and use yaml.safe_load.",
    ecosystem: "pypi",
  },
];

/** Naive semver check — version is "less than" the boundary in a `<x.y.z` range. */
function isVulnerable(version: string, range: string): boolean {
  const m = range.match(/^<(\d+)\.(\d+)\.(\d+)/);
  if (!m) return false;
  const cleaned = version.replace(/^[\^~>=<]+/, "");
  const v = cleaned.match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!v) return false;
  const a = [+v[1], +v[2], +v[3]];
  const b = [+m[1], +m[2], +m[3]];
  for (let i = 0; i < 3; i++) {
    if (a[i] < b[i]) return true;
    if (a[i] > b[i]) return false;
  }
  return false;
}

function parsePackageJson(content: string): Record<string, string> {
  try {
    const pkg = JSON.parse(content);
    return { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  } catch {
    return {};
  }
}

function parseRequirementsTxt(content: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_.-]+)\s*==\s*([0-9.]+)/);
    if (m) out[m[1].toLowerCase()] = m[2];
  }
  return out;
}

export const checkDeps = tool(
  "check_deps",
  "Scan a dependency manifest (package.json or requirements.txt) for known-vulnerable package versions. Returns CVE-tagged findings.",
  {
    properties: {
      manifest_type: {
        type: "string",
        enum: ["package.json", "requirements.txt"],
        description: "Type of manifest",
      },
      content: { type: "string", description: "Manifest file content" },
    },
    required: ["manifest_type", "content"],
  },
  async (args: { manifest_type: string; content: string }) => {
    const deps =
      args.manifest_type === "package.json"
        ? parsePackageJson(args.content)
        : parseRequirementsTxt(args.content);

    const findings: Finding[] = [];
    const ecosystem = args.manifest_type === "package.json" ? "npm" : "pypi";

    for (const [name, version] of Object.entries(deps)) {
      const vulns = KNOWN_VULNS.filter(
        (v) => v.ecosystem === ecosystem && v.name.toLowerCase() === name.toLowerCase(),
      );
      for (const vuln of vulns) {
        if (isVulnerable(version, vuln.vulnerableRange)) {
          findings.push({
            id: `dep:${name}@${version}:${vuln.cve}`,
            severity: vuln.severity,
            category: "deps",
            title: `${name}@${version} — ${vuln.cve}`,
            description: vuln.description,
            file: args.manifest_type,
            line: 0,
            snippet: `"${name}": "${version}"`,
            cwe: "CWE-1104",
            fix_hint: vuln.fix_hint,
          });
        }
      }
    }

    return {
      text: JSON.stringify(
        { ecosystem, total_deps: Object.keys(deps).length, vulnerabilities: findings },
        null,
        2,
      ),
      details: { count: findings.length },
    };
  }
);
