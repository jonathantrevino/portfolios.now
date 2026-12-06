"use client";

import { CheckCircle2, Circle, Link, Loader2, XCircle } from "lucide-react";
import { Input } from "../../components/Input";
import { StepIndicator } from "../../components/StepIndicator";
import { Button } from "../../components/Button";
import { useState } from "react";

import { SubmitHandler, useForm } from "react-hook-form";
import { StepHeader } from "./components/StepHeader";
import { StepSubmitURL } from "./components/SubmitURL";
import { StepScanning } from "./components/Scanning";
import { StepFailed } from "./components/Failed";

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
  onNext: () => void;
  onFail?: () => void;
  onBack?: () => void;
};

export default function page() {
  const [screen, setScreen] = useState<Screen>("submit");
  const { step, label, working } = SUBMIT_PORTFOLIO_SCREENS[screen];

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
          onNext={() => setScreen("scanning")}
          onFail={() => setScreen("failed")}
        />
      )}
      {screen === "scanning" && (
        <StepScanning onNext={() => setScreen("review")} />
      )}
      {screen === "failed" && (
        <StepFailed onNext={() => setScreen("scanning")} />
      )}
    </div>
  );
}
