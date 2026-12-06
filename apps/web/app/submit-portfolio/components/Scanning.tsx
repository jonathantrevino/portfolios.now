import { Loader2, CheckCircle2, XCircle, Circle } from "lucide-react";
import { StepProps } from "../page";
import { StepHeader } from "./StepHeader";

export function StepScanning({ onNext }: StepProps) {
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
