type StepIndicatorProps = {
  steps: number;
  currentStep: number;
  working: boolean;
  label: string;
};
export function StepIndicator({
  steps,
  currentStep,
  working,
  label,
}: StepIndicatorProps) {
  return (
    <div className="flex gap-4 items-center">
      <div className="flex gap-1">
        {Array.from({ length: steps }).map((_, index) => {
          const isCurrent = index === currentStep;
          const isDone = index < currentStep;
          return (
            <div
              key={index}
              className={[
                "h-2 rounded-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none",
                isCurrent && working ? "w-7" : "w-2",
                isCurrent || isDone ? "bg-brand" : "bg-line",
              ].join(" ")}
            ></div>
          );
        })}
      </div>
      {/* <p className="font-sans text-[14px] text-muted">{label}</p> */}
    </div>
  );
}
