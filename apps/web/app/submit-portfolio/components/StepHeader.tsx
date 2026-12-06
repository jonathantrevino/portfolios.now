type StepHeaderProps = {
  title: string;
  description: string;
};
export function StepHeader({ title, description }: StepHeaderProps) {
  return (
    <div className="space-y-3.5">
      <h1 className="font-heading font-semibold text-[48px] text-ink text-hero text-balance">
        {title}
      </h1>
      <p className="font-sans text-muted">{description}</p>
    </div>
  );
}
