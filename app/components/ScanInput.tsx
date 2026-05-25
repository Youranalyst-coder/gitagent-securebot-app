"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const EXAMPLES = [
  { label: "Demo (vulnerable Node.js code)", value: "demo" },
  { label: "OWASP Juice Shop", value: "https://github.com/juice-shop/juice-shop" },
  { label: "DVWA", value: "https://github.com/digininja/DVWA" },
];

export default function ScanInput() {
  const router = useRouter();
  const [value, setValue] = useState("demo");
  const [loading, setLoading] = useState(false);

  function start(input: string) {
    setLoading(true);
    const params = new URLSearchParams();
    if (input === "demo") params.set("demo", "1");
    else params.set("repo", input);
    router.push(`/scan?${params.toString()}`);
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          start(value.trim() || "demo");
        }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="github.com/org/repo  or  'demo'"
          className="flex-1 bg-dark-800 border border-dark-600 rounded-lg px-4 py-3 text-base font-mono placeholder-[#6e7681] focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/30 transition"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-gradient-to-br from-accent-blue to-accent-purple hover:opacity-90 disabled:opacity-50 px-6 py-3 rounded-lg font-medium text-white shadow-lg shadow-accent-blue/20 transition whitespace-nowrap"
        >
          {loading ? "Starting…" : "▶ Scan with SecureBot"}
        </button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2 items-center text-sm">
        <span className="text-[#8b949e]">Try:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex.value}
            onClick={() => {
              setValue(ex.value);
              start(ex.value);
            }}
            className="px-3 py-1 rounded-full border border-dark-600 text-[#8b949e] hover:text-white hover:border-accent-blue transition text-xs"
          >
            {ex.label}
          </button>
        ))}
      </div>
    </div>
  );
}
