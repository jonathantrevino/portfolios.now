"use client";

import { StepIndicator } from "../../components/StepIndicator";
import { useState } from "react";

import { StepSubmitURL } from "./components/SubmitURL";
import { StepScanning } from "./components/Scanning";
import { StepFailed } from "./components/Failed";
import { StepReview } from "./components/Review";

type Screen = "submit" | "scanning" | "failed" | "review" | "done";
const SUBMIT_PORTFOLIO_SCREENS: Record<
  Screen,
  { step: number; label: string; working: boolean }
> = {
  submit: { step: 0, label: "Paste Your Link", working: false },
  scanning: { step: 0, label: "Scanning Your Portfolio", working: true },
  failed: { step: 0, label: "Portfolio Scan Failed", working: false },
  review: { step: 1, label: "Review Your Portfolio", working: false },
  done: { step: 2, label: "Portfolio Submitted", working: false },
};

const TOTAL_STEPS = 3;

export type StepProps = {
  onNext: (id: string, url: string) => void;
  onFail?: () => void;
  onBack?: () => void;
};

export default function page() {
  const [screen, setScreen] = useState<Screen>("submit");
  const { step, label, working } = SUBMIT_PORTFOLIO_SCREENS[screen];
  const [submission, setSubmission] = useState<{
    id: string;
    url: string;
  } | null>(null);

  return (
    <div className="space-y-4">
      <StepIndicator
        steps={TOTAL_STEPS}
        currentStep={step}
        label={label}
        working={working}
      />
      {screen === "submit" && (
        <StepSubmitURL
          onNext={(id, url) => {
            setSubmission({ id, url });
            setScreen("scanning");
          }}
          onFail={() => setScreen("failed")}
        />
      )}
      {screen === "scanning" && submission && (
        <StepScanning
          scanId={submission.id}
          url={submission.url}
          onNext={() => setScreen("review")}
        />
      )}
      {screen === "review" && submission && (
        <StepReview scanId={submission.id} onNext={() => setScreen("done")} />
      )}
      {screen === "failed" && (
        <StepFailed onNext={() => setScreen("scanning")} />
      )}
    </div>
  );
}
