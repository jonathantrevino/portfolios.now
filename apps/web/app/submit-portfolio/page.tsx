"use client";

import { CheckCircle2, Circle, Link, Loader2, XCircle } from "lucide-react";
import { Input } from "../../components/Input";
import { StepIndicator } from "../../components/StepIndicator";
import { Button } from "../../components/Button";
import { Dispatch, SetStateAction, useState } from "react";

import { FormState, SubmitHandler, useForm } from "react-hook-form";
import { submitPortfolio } from "./actions";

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

type StepHeaderProps = {
  title: string;
  description: string;
};

type SubmitPortfolioFormFields = {
  url: string;
};

type StepProps = {
  onNext: () => void;
  onBack?: () => void;
};

function StepHeader({ title, description }: StepHeaderProps) {
  return (
    <div className="space-y-3.5">
      <h1 className="font-heading font-semibold text-[48px] text-ink text-hero text-balance">
        {title}
      </h1>
      <p className="font-sans text-muted">{description}</p>
    </div>
  );
}

function StepSubmitPortfolio({ onNext }: StepProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SubmitPortfolioFormFields>();
  const onSubmit: SubmitHandler<SubmitPortfolioFormFields> = async (data) => {
    // TODO: send url to api to validate then initiate scanning processing
    const result = await submitPortfolio(data.url);
    if (!result.ok) {
      setError("url", { message: result.error });
      return;
    }
    onNext();
  };

  return (
    <div>
      <StepHeader
        title="Submit your portfolio"
        description="Paste the link to your portfolio. We scan it and fill in your details, and you can check everything before it goes live."
      />

      <form className="pt-8" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex gap-2.5">
          <Input
            {...register("url", {
              required: "URL is required",
              pattern: {
                value:
                  /^(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?::\d+)?(?:\/[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)?$/,
                message:
                  "Please enter a valid URL (e.g., https://example.com or example.com)",
              },
            })}
            error={errors.url?.message ?? ""}
            label="Portfolio URL"
            icon={<Link size={18} />}
            placeholder="https://www.example.com or example.com"
            className="flex-1"
          />
          <Button
            type="submit"
            className="relative top-7.5"
            disabled={isSubmitting}
          >
            Submit Portfolio
          </Button>
        </div>
      </form>
    </div>
  );
}

function StepScanning({ onNext }: StepProps) {
  return (
    <div className="space-y-4">
      <StepHeader
        title="Scanning your portfolio"
        description="This can take a minute. Keep this page open and we’ll show you what we found."
      />
      <div className="space-y-1">
        <ScanningItem
          isLoading={true}
          status="pending"
          label="Opened https://www.jonathantrevino.com"
        />
        <ScanningItem
          isLoading={false}
          status="ok"
          label="Taking screenshots of homepage"
        />
        <ScanningItem
          isLoading={false}
          status="pending"
          label="Parsing details"
        />
      </div>
    </div>
  );
}

type ScanningItemProps = {
  isLoading: boolean;
  status: "ok" | "pending" | "fail";
  label: string;
};

function StepFailed({ onNext }: StepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SubmitPortfolioFormFields>();
  const onSubmit: SubmitHandler<SubmitPortfolioFormFields> = async (data) => {
    console.log(data);
    // TODO: send url to api to validate then initiate scanning processing
    onNext();
  };

  return (
    <div className="space-y-4">
      <StepHeader
        title="We couldn't scan your portfolio"
        description="https://www.jonathantrevino.com didn't load in time, so we couldn't read your details."
      />
      <div className="bg-surface px-4 py-3.5 rounded-xl font-sans space-y-2.5">
        <h2 className="font-semibold text-ink">What you can try</h2>
        <ul className="text-secondary list-disc pl-5">
          <li>Open the link in your browser to check that the site is live</li>
          <li>Make sure the site isn't password protected</li>
          <li>Wait a few minutes and try again</li>
        </ul>
      </div>
      <form className="pt-8" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex gap-2.5">
          <Input
            {...register("url", {
              required: "URL is required",
              pattern: {
                value:
                  /^(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?::\d+)?(?:\/[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)?$/,
                message:
                  "Please enter a valid URL (e.g., https://example.com or example.com)",
              },
            })}
            error={errors.url?.message ?? ""}
            label="Portfolio URL"
            icon={<Link size={18} />}
            placeholder="https://www.example.com or example.com"
            className="flex-1"
          />
          <Button type="submit" className="relative top-7.5">
            Submit Portfolio
          </Button>
        </div>
      </form>
    </div>
  );
}

function ScanningItem({ isLoading, status, label }: ScanningItemProps) {
  return (
    <div className="flex gap-4 items-center bg-surface px-4 py-3.5 rounded-xl font-sans">
      {isLoading ? (
        <Loader2 size={18} className="animate-spin text-brand" />
      ) : status === "ok" ? (
        <CheckCircle2 size={18} />
      ) : status === "fail" ? (
        <XCircle size={18} />
      ) : (
        <Circle size={18} />
      )}
      <p className={status === "pending" ? "text-muted" : "text-ink"}>
        {label}
      </p>
    </div>
  );
}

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
        <StepSubmitPortfolio onNext={() => setScreen("scanning")} />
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
