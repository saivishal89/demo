import { AlertCircle, RefreshCw, WifiOff } from "lucide-react";

import { ApiClientError } from "@/lib/api";

interface ErrorBannerProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorBanner({ error, onRetry }: ErrorBannerProps) {
  if (!error) return null;

  const isApiError = error instanceof ApiClientError;
  const code = isApiError ? error.code : "UNEXPECTED_ERROR";
  const message =
    error instanceof Error ? error.message : "An unexpected error occurred.";
  const details = isApiError ? error.details : "";
  const isOffline = code === "BACKEND_UNAVAILABLE";

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {isOffline ? (
            <WifiOff className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
          )}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm">{message}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-red-100 text-red-800 border border-red-200">
                {code}
              </span>
            </div>
            {details && <p className="text-xs text-red-800/90">{details}</p>}
            {isOffline && (
              <p className="text-xs text-red-800/90 pt-1">
                Verify the backend service is running (<code className="font-mono">BACKEND_URL</code> / <code className="font-mono">vercel dev</code>) or set{" "}
                <code className="font-mono">NEXT_PUBLIC_ENABLE_DEMO_MODE=true</code> for offline UI preview.
              </p>
            )}
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white text-red-700 border border-red-200 hover:bg-red-100 transition-colors shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
