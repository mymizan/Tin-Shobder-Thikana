"use client";

import type { AddressState } from "@/types/location";

type AddressPanelProps = {
  address: AddressState;
  onRetry: () => void;
  onShare: () => void;
  onNavigate: () => void;
  /** Transient user feedback for share/copy, e.g. "Address copied". */
  feedback: string | null;
  /** Optional locality line from reverse geocoding (best effort). */
  placeLabel: string | null;
};

/**
 * Address display plus Share / Navigate actions. Always reflects the current
 * selection; demo-engine output is visibly badged during development.
 */
export function AddressPanel({ address, onRetry, onShare, onNavigate, feedback, placeLabel }: AddressPanelProps) {
  return (
    <section aria-label="Three-word address" className="border-t border-slate-100 pt-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        তিন শব্দের ঠিকানা
        <span className="ml-1 font-normal normal-case tracking-normal">· three-word address</span>
      </p>

      <div className="mt-1 min-h-12" aria-live="polite">
        {address.status === "idle" && (
          <p className="text-sm text-slate-500">
            Search for a place or tap the map to get its three-word address.
          </p>
        )}
        {address.status === "loading" && (
          <p className="text-sm text-slate-500">Generating address…</p>
        )}
        {address.status === "error" && (
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-red-700">{address.message}</p>
            <button
              type="button"
              onClick={onRetry}
              className="shrink-0 rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              Retry
            </button>
          </div>
        )}
        {address.status === "ready" && (
          <>
            <p className="text-2xl font-bold leading-snug text-slate-900" lang="bn">
              {address.result.formatted}
            </p>
            {address.result.isDemo && (
              <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                Demo address — not a real location address
              </span>
            )}
          </>
        )}
      </div>

      {placeLabel && <p className="mt-1 truncate text-xs text-slate-500">{placeLabel}</p>}

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onShare}
          disabled={address.status !== "ready"}
          className="flex-1 rounded-lg bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Share
        </button>
        <button
          type="button"
          onClick={onNavigate}
          disabled={address.status !== "ready"}
          className="flex-1 rounded-lg border border-emerald-700 bg-white px-3 py-2.5 text-sm font-semibold text-emerald-800 shadow-sm hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400 disabled:hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          Navigate
        </button>
      </div>

      {feedback && (
        <p className="mt-2 text-xs text-slate-600" role="status">
          {feedback}
        </p>
      )}
    </section>
  );
}
