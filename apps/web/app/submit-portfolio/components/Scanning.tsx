"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, XCircle, Circle } from "lucide-react";
import {
  getScanStatus,
  type ScanResponse,
  type StepKey,
  type StepStatus,
} from "../actions";
import { StepProps } from "../page";
import { StepHeader } from "./StepHeader";

const POLL_MS = 1500;

function stepLabels(url: string): Record<StepKey, Record<StepStatus, string>> {
  return {
    open: {
      pending: `Open ${url}`,
      running: `Opening ${url}`,
      ok: `Opened ${url}`,
      fail: `Couldn't open ${url}`,
    },
    screenshot: {
      pending: "Take screenshots of homepage",
      running: "Taking screenshots of homepage",
      ok: "Took screenshots of homepage",
      fail: "Couldn't take screenshots",
    },
    parse: {
      pending: "Parse details",
      running: "Parsing details",
      ok: "Parsed details",
      fail: "Couldn't parse details",
    },
  };
}

const STEP_ORDER: StepKey[] = ["open", "screenshot", "parse"];

function useScanStatus(scanId: string) {
  const [data, setData] = useState<ScanResponse | null>(null);
  const [networkError, setNetworkError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      const result = await getScanStatus(scanId);
      if (cancelled) return;

      if (!result.ok) {
        setNetworkError(true); // keep trying; temporary blips happen
      } else {
        setData(result.data);
        setNetworkError(false);
        if (result.data.status !== "running") return; // finished: stop polling
      }

      timer = setTimeout(poll, POLL_MS);
    }

    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [scanId]);

  return { data, networkError };
}

export function StepScanning({
  onNext,
  scanId,
  url,
}: StepProps & { scanId: string; url: string }) {
  const { data, networkError } = useScanStatus(scanId);
  const labels = stepLabels(url);

  // Move on automatically shortly after the scan finishes successfully
  useEffect(() => {
    if (data?.status !== "done") return;
    const t = setTimeout(onNext, 800);
    return () => clearTimeout(t);
  }, [data?.status, onNext]);

  return (
    <div className="space-y-4">
      <StepHeader
        title="Scanning your portfolio"
        description="This can take a minute. Keep this page open and we'll show you what we found."
      />
      <div className="space-y-1">
        {STEP_ORDER.map((key) => {
          const step = data?.steps[key] ?? { status: "pending" as const };
          return (
            <ScanningItem
              key={key}
              status={step.status}
              label={labels[key][step.status]}
              error={step.error}
            />
          );
        })}
      </div>
      {networkError && (
        <p className="text-sm text-muted">
          Having trouble reaching the server. Retrying…
        </p>
      )}
    </div>
  );
}

type ScanningItemProps = {
  status: StepStatus;
  label: string;
  error?: string;
};

function ScanningItem({ status, label, error }: ScanningItemProps) {
  return (
    <div className="flex gap-4 items-start bg-surface px-4 py-3.5 rounded-xl font-sans">
      <span className="mt-0.5 shrink-0">
        {status === "running" ? (
          <Loader2 size={18} className="animate-spin text-brand" />
        ) : status === "ok" ? (
          <CheckCircle2 size={18} />
        ) : status === "fail" ? (
          <XCircle size={18} className="text-red-600" />
        ) : (
          <Circle size={18} className="text-muted" />
        )}
      </span>
      <div className="min-w-0">
        <p className={status === "pending" ? "text-muted" : "text-ink"}>
          {label}
        </p>
        {status === "fail" && error && (
          <p className="text-sm text-red-600 mt-0.5 wrap-break-words">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
