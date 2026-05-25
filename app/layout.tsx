import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "GitAgent SecureBot — AI Security Scanner & Auto-Fixer",
  description:
    "An autonomous security agent built on GitAgent. Scans repos for vulnerabilities and generates fixes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-dark-900 text-[#e6edf3]">
        <header className="border-b border-dark-700 bg-dark-800/60 backdrop-blur sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple grid place-items-center shadow-lg shadow-accent-blue/20">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-white"
                >
                  <path
                    d="M12 2L4 6v6c0 5 3.5 9.5 8 10 4.5-.5 8-5 8-10V6l-8-4z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 12l2 2 4-4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <div className="font-semibold tracking-tight group-hover:text-accent-blue transition">
                  SecureBot
                </div>
                <div className="text-[10px] text-[#8b949e] font-mono">
                  built on GitAgent
                </div>
              </div>
            </Link>
            <nav className="flex items-center gap-5 text-sm text-[#8b949e]">
              <a
                href="https://github.com/open-gitagent/gitagent"
                target="_blank"
                className="hover:text-white transition"
              >
                GitAgent ↗
              </a>
              <a
                href="https://github.com/Youranalyst-coder/gitagent-securebot"
                target="_blank"
                className="hover:text-white transition"
              >
                Source ↗
              </a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-dark-700 mt-20 py-6 text-center text-xs text-[#8b949e]">
          Built for the Lzyr Builder Challenge · Powered by{" "}
          <a
            href="https://github.com/open-gitagent/gitagent"
            className="text-accent-blue hover:underline"
          >
            GitAgent
          </a>
        </footer>
      </body>
    </html>
  );
}
