"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type {
  StreamEvent,
  Finding,
  ScanSummary,
} from "@/lib/types";
import AgentStream from "../components/AgentStream";
import VulnerabilityCard from "../components/VulnerabilityCard";
import SummaryBar from "../components/SummaryBar";

export default function ScanPage() {
  return (
    <Suspense fallback={<ScanLoadingFallback />}>
      <ScanInner />
    </Suspense>
  );
}

function ScanLoadingFallback() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-12 text-center text-[#8b949e]">
      <div className="inline-flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-accent-blue animate-pulse-glow" />
        Booting SecureBot…
      </div>
    </div>
  );
}

function ScanInner() {
  const params = useSearchParams();
  const router = useRouter();

  const repoUrl = params.get("repo");
  const isDemo = params.get("demo") === "1" || !repoUrl;

  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [thinking, setThinking] = useState("");
  const [summary, setSummary] = useState<ScanSummary | null>(null);
  const [running, setRunning] = useState(false);
  const [cost, setCost] = useState<{ totalCostUsd: number; totalTokens: number }>(
    { totalCostUsd: 0, totalTokens: 0 },
  );
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    runScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runScan() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isDemo ? {} : { repoUrl }),
      });
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";

        for (const part of parts) {
          if (!part.startsWith("data:")) continue;
          try {
            const ev: StreamEvent = JSON.parse(part.slice(5).trim());
            handleEvent(ev);
          } catch {
            /* ignore parse errors */
          }
        }
      }
    } catch (e: any) {
      setError(e?.message || "Scan failed");
    } finally {
      setRunning(false);
    }
  }

  function handleEvent(ev: StreamEvent) {
    setEvents((prev) => [...prev, ev]);
    switch (ev.type) {
      case "thinking":
        setThinking((t) => t + ev.data);
        break;
      case "finding":
        setFindings((prev) => {
          if (prev.some((f) => f.id === ev.data.id)) return prev;
          return [...prev, ev.data];
        });
        break;
      case "summary":
        setSummary(ev.data);
        break;
      case "cost":
        setCost(ev.data);
        break;
      case "error":
        setError(ev.data);
        break;
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <button
            onClick={() => router.push("/")}
            className="text-sm text-[#8b949e] hover:text-white mb-1"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold">
            {isDemo ? "Demo scan" : "Scanning"}
            {!isDemo && (
              <span className="ml-2 text-base font-mono text-accent-blue break-all">
                {repoUrl}
              </span>
            )}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {running && (
            <span className="flex items-center gap-2 text-sm text-[#8b949e]">
              <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse-glow" />
              SecureBot is working…
            </span>
          )}
          {!running && !error && (
            <span className="flex items-center gap-2 text-sm text-accent-green">
              ✓ Scan complete
            </span>
          )}
          {cost.totalTokens > 0 && (
            <span className="text-xs font-mono text-[#8b949e]">
              {cost.totalTokens} tok · ${cost.totalCostUsd.toFixed(4)}
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-accent-red/10 border border-accent-red/40 rounded-xl text-accent-red text-sm">
          ⚠ {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-sm uppercase tracking-widest text-[#8b949e] mb-2">
            Agent stream
          </h2>
          <AgentStream events={events} thinking={thinking} />
        </div>

        <div>
          <h2 className="text-sm uppercase tracking-widest text-[#8b949e] mb-2">
            Findings ({findings.length})
          </h2>
          <SummaryBar summary={summary} />
          <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
            {findings.length === 0 && !running && !error && (
              <div className="text-center py-12 text-[#8b949e]">
                No vulnerabilities detected. 🎉
              </div>
            )}
            {findings.length === 0 && running && (
              <div className="bg-dark-800/40 border border-dark-700 rounded-xl p-6 text-center text-[#8b949e] shimmer">
                Awaiting findings…
              </div>
            )}
            {findings.map((f) => (
              <VulnerabilityCard key={f.id} finding={f} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
