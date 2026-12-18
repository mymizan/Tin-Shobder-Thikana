"use client";

const GITHUB_URL = "https://github.com/mymizan/Tin-Shobder-Thikana";

/**
 * Thin bottom bar: project link and copyright left, build credit right.
 * Rendered in normal flow (not over the map) so map-data attribution stays visible.
 */
export function AppFooter() {
  const developer = process.env.NEXT_PUBLIC_DEVELOPER_NAME ?? "Md Yakub Mizan";
  return (
    <footer className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-1 text-[11px] leading-5 text-slate-600">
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
        <span>© {new Date().getFullYear()} {developer}</span>
      </p>
      <p className="shrink-0 text-slate-500">Built with Muse</p>
    </footer>
  );
}
