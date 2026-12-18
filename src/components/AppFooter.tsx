"use client";

const GITHUB_URL = "https://github.com/mymizan/Tin-Shobder-Thikana";
const MUSE_URL = "https://dev.meta.ai/products/muse-code";

/**
 * Thin bottom bar: project link and copyright left, build credit right.
 * Rendered in normal flow (not over the map) so map-data attribution stays visible.
 */
export function AppFooter() {
  return (
    <footer className="flex items-center justify-between gap-2 border-t border-slate-300 bg-slate-100 px-3 py-1 text-[11px] leading-5 text-slate-600">
      <p className="truncate">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          GitHub
        </a>
        <span className="mx-1.5 text-slate-300" aria-hidden="true">
          |
        </span>
        <span>© {new Date().getFullYear()} Md Yakub Mizan</span>
      </p>
      <p className="shrink-0 text-slate-500">
        Built with{" "}
        <a
          href={MUSE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-emerald-700 hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          Muse
        </a>
      </p>
    </footer>
  );
}
