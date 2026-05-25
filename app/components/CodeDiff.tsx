"use client";

import type { Fix } from "@/lib/types";

export default function CodeDiff({ fix }: { fix: Fix }) {
  return (
    <div className="border border-dark-600 rounded-lg overflow-hidden mt-3 animate-fade-in-up">
      <div className="bg-dark-800 px-3 py-2 text-xs font-mono text-[#8b949e] border-b border-dark-600 flex items-center justify-between">
        <span>{fix.file}</span>
        <span className="text-accent-green">✓ patched</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-dark-600">
        <div>
          <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-accent-red bg-accent-red/5 border-b border-dark-600">
            − before (vulnerable)
          </div>
          <pre className="p-3 text-xs font-mono text-[#f0f6fc] bg-accent-red/5 overflow-x-auto whitespace-pre-wrap">
            {fix.before}
          </pre>
        </div>
        <div>
          <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-accent-green bg-accent-green/5 border-b border-dark-600">
            + after (secure)
          </div>
          <pre className="p-3 text-xs font-mono text-[#f0f6fc] bg-accent-green/5 overflow-x-auto whitespace-pre-wrap">
            {fix.after}
          </pre>
        </div>
      </div>
      <div className="bg-dark-800/60 px-3 py-2 text-xs text-[#8b949e] border-t border-dark-600">
        <span className="text-accent-blue font-semibold">Why:</span> {fix.explanation}
      </div>
    </div>
  );
}
