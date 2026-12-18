import Link from "next/link";
import { Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
};

export default function ViewSwitch({ basePath, searchParams }: Props) {
  const current = searchParams.view === "mobile" ? "mobile" : "desktop";
  const href = (view: "desktop" | "mobile") => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams))
      if (typeof v === "string") params.set(k, v);
    if (view === "desktop") params.delete("view");
    else params.set("view", view);
    const q = params.toString();
    return q ? `${basePath}?${q}` : basePath;
  };
  const items = [
    { view: "desktop" as const, label: "Desktop previews", Icon: Monitor },
    { view: "mobile" as const, label: "Mobile previews", Icon: Smartphone },
  ];
  return (
    <div
      role="group"
      aria-label="Preview size"
      className="flex gap-0.5 rounded-[10px] bg-[#F3F3F0] p-0.5"
    >
      {items.map(({ view, label, Icon }) => (
        <Link
          key={view}
          href={href(view)}
          scroll={false}
          aria-label={label}
          aria-current={current === view ? "true" : undefined}
          className={cn(
            "inline-flex h-6.5 w-8 items-center justify-center rounded-lg transition-colors",
            current === view
              ? "bg-white text-[#141414] shadow-[0_1px_2px_rgba(20,20,20,0.08)]"
              : "text-[#8A8A86] hover:text-[#141414]",
          )}
        >
          <Icon aria-hidden className="size-3.75" strokeWidth={1.8} />
        </Link>
      ))}
    </div>
  );
}
