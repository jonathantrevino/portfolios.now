"use server";

import { apiFetch } from "@/lib/api";
import { ok, type ActionResult } from "@/lib/result";
import { headers } from "next/headers";

type Submission = { id: string; url: string; status: string };

export async function submitPortfolio(
  url: string,
): Promise<ActionResult<Submission>> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  const clientIp =
    forwardedFor?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    (process.env.NODE_ENV === "development" ? "127.0.0.1" : "");

  return apiFetch<Submission>("/submit", {
    method: "POST",
    headers: {
      ...(clientIp && { "X-Client-IP": clientIp }),
    },
    body: JSON.stringify({ url }),
  });
}

export type StepStatus = "pending" | "running" | "ok" | "fail";
export type StepKey = "open" | "screenshot" | "parse";

export type ScanResponse = {
  status: "running" | "done" | "failed";
  steps: Record<StepKey, { status: StepStatus; error?: string }>;
};

type SubmissionStatus =
  | "queued"
  | "scanning"
  | "capturing"
  | "extracting"
  | "ready_for_review"
  | "failed";

type ApiSubmission = {
  id: string;
  status: SubmissionStatus;
  error?: string | null;
  failed_step?: StepKey | null;
};

const STEP_ORDER: StepKey[] = ["open", "screenshot", "parse"];

// Which step is running for each database status.
const RUNNING_STEP: Partial<Record<SubmissionStatus, StepKey>> = {
  scanning: "open",
  capturing: "screenshot",
  extracting: "parse",
};

function toScanResponse(sub: ApiSubmission): ScanResponse {
  const steps = {} as ScanResponse["steps"];

  if (sub.status === "ready_for_review") {
    for (const key of STEP_ORDER) steps[key] = { status: "ok" };
    return { status: "done", steps };
  }

  // The step that is running now, or the one that failed.
  const current =
    sub.status === "failed"
      ? (sub.failed_step ?? "open")
      : RUNNING_STEP[sub.status];
  const currentIndex = current ? STEP_ORDER.indexOf(current) : -1;

  STEP_ORDER.forEach((key, i) => {
    if (i < currentIndex) {
      steps[key] = { status: "ok" };
    } else if (i === currentIndex) {
      steps[key] =
        sub.status === "failed"
          ? { status: "fail", error: sub.error ?? undefined }
          : { status: "running" };
    } else {
      steps[key] = { status: "pending" };
    }
  });

  return { status: sub.status === "failed" ? "failed" : "running", steps };
}

export async function getScanStatus(
  id: string,
): Promise<ActionResult<ScanResponse>> {
  const result = await apiFetch<ApiSubmission>(`/submit/${id}`);
  if (!result.ok) return result;
  return ok(toScanResponse(result.data));
}
