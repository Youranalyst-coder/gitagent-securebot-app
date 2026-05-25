"use client";

import type { ScanSummary } from "@/lib/types";

export default function SummaryBar({ summary }: { summary: ScanSummary | null }) {
  if (!summary) return null;
  return (
    <div className="bg-dark-800/60 border border-dark-700 rounded-xl p-4 mb-4 animate-fade-in-up">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <div className="text-3xl font-bold">{summary.total}</div>
          <div className="text-xs uppercase tracking-wider text-[#8b949e]">
            findings
          </div>
        </div>
        <div className="h-10 w-px bg-dark-600" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <Stat n={summary.critical} label="Critical" color="text-accent-red" />
          <Stat n={summary.high} label="High" color="text-accent-orange" />
          <Stat n={summary.medium} label="Medium" color="text-yellow-400" />
          <Stat n={summary.low} label="Low" color="text-accent-blue" />
        </div>
        <div className="text-right text-xs text-[#8b949e]">
          <div className="font-mono">{summary.scan_duration_ms}ms</div>
          <div>scan time</div>
        </div>
      </div>
    </div>
  );
}

function Stat({ n, label, color }: { n: number; label: string; color: string }) {
  return (
    <div>
      <div className={`text-xl font-bold ${color}`}>{n}</div>
      <div className="text-[10px] uppercase tracking-wider text-[#8b949e]">
        {label}
      </div>
    </div>
  );
}
