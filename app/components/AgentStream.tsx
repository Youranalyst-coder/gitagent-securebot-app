"use client";

import { useEffect, useRef } from "react";
import type { StreamEvent } from "@/lib/types";

export default function AgentStream({
  events,
  thinking,
}: {
  events: StreamEvent[];
  thinking: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [events.length, thinking]);

  return (
    <div
      ref={ref}
      className="bg-black/60 border border-dark-700 rounded-xl p-4 font-mono text-xs leading-relaxed h-[70vh] overflow-y-auto"
    >
      <div className="flex items-center gap-2 pb-3 mb-3 border-b border-dark-700 text-[#8b949e]">
        <span className="w-2.5 h-2.5 rounded-full bg-accent-red" />
        <span className="w-2.5 h-2.5 rounded-full bg-accent-orange" />
        <span className="w-2.5 h-2.5 rounded-full bg-accent-green" />
        <span className="ml-2 text-[10px] uppercase tracking-widest">
          gitagent · live agent stream
        </span>
      </div>

      <div className="space-y-1.5">
        {events.map((ev, i) => {
          if (ev.type === "thinking") return null;
          if (ev.type === "tool_call") {
            return (
              <div key={i} className="text-accent-purple animate-fade-in-up">
                <span className="text-[#6e7681]">[tool_call]</span>{" "}
                <span className="font-semibold">{ev.data.tool}</span>
                <span className="text-[#8b949e]">
                  ({JSON.stringify(ev.data.args).slice(0, 80)}
                  {JSON.stringify(ev.data.args).length > 80 ? "…" : ""})
                </span>
              </div>
            );
          }
          if (ev.type === "tool_result") {
            return (
              <div key={i} className="text-accent-green/80 animate-fade-in-up">
                <span className="text-[#6e7681]">[tool_result]</span>{" "}
                <span>{ev.data.tool}</span>
                <span className="text-[#8b949e]"> → {ev.data.result.slice(0, 100)}</span>
              </div>
            );
          }
          if (ev.type === "finding") {
            return (
              <div key={i} className="text-accent-red animate-fade-in-up">
                <span className="text-[#6e7681]">[finding]</span>{" "}
                <span className="font-semibold">{ev.data.severity.toUpperCase()}</span>{" "}
                {ev.data.cwe} — {ev.data.title}
              </div>
            );
          }
          if (ev.type === "fix") {
            return (
              <div key={i} className="text-accent-blue animate-fade-in-up">
                <span className="text-[#6e7681]">[fix]</span>{" "}
                <span className="font-semibold">{ev.data.file}</span> patched
              </div>
            );
          }
          if (ev.type === "summary") {
            return (
              <div
                key={i}
                className="mt-2 p-2 bg-dark-800 border border-dark-600 rounded text-white animate-fade-in-up"
              >
                <span className="text-[#6e7681]">[summary]</span>{" "}
                {ev.data.total} findings: {ev.data.critical}c / {ev.data.high}h /{" "}
                {ev.data.medium}m / {ev.data.low}l in {ev.data.scan_duration_ms}ms
              </div>
            );
          }
          if (ev.type === "cost") {
            return (
              <div key={i} className="text-[#8b949e]">
                <span className="text-[#6e7681]">[cost]</span> $
                {ev.data.totalCostUsd.toFixed(4)} · {ev.data.totalTokens} tokens
              </div>
            );
          }
          if (ev.type === "error") {
            return (
              <div key={i} className="text-accent-red">
                <span className="text-[#6e7681]">[error]</span> {ev.data}
              </div>
            );
          }
          if (ev.type === "complete") {
            return (
              <div key={i} className="text-accent-green animate-fade-in-up">
                <span className="text-[#6e7681]">[complete]</span> session ready ·{" "}
                {ev.data.sessionId || "—"}
              </div>
            );
          }
          return null;
        })}

        {/* Live thinking text */}
        {thinking && (
          <div className="text-[#c9d1d9] whitespace-pre-wrap pt-2 border-t border-dark-700/50 mt-2">
            {thinking}
            <span className="inline-block w-2 h-3 bg-accent-blue ml-0.5 animate-pulse-glow" />
          </div>
        )}
      </div>
    </div>
  );
}
