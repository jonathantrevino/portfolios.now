import Link from "next/link";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FilterGroup = {
  param: string; // "role", "style", "type"
  label: string;
  options: { label: string; value: string }[];
};

type SearchParams = Record<string, string | string[] | undefined>;

type FiltersProps = {
  basePath: string; // "/portfolios"
  groups: FilterGroup[];
  searchParams: SearchParams;
  aside?: ReactNode; // usually <ViewSwitch />
  className?: string;
};

// Builds the link for a pill: turns its value on, or off if it's already on.
function toggleHref(
  basePath: string,
  current: SearchParams,
  param: string,
  value: string,
) {
  const params = new URLSearchParams();
  for (const [key, val] of Object.entries(current)) {
    if (typeof val === "string") params.set(key, val);
  }
  if (params.get(param) === value) params.delete(param);
  else params.set(param, value);
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export default function Filters({
  basePath,
  groups,
  searchParams,
  aside,
  className,
}: FiltersProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 pt-2 pb-5",
        className,
      )}
    >
      <nav
        aria-label="Filters"
        className={cn(
          "flex min-w-0 max-w-[66rem] flex-1 items-center gap-1.5 overflow-x-auto pr-12 pb-2",
          // scrollbar: space always kept, only visible on hover or keyboard focus
          "[scrollbar-width:thin] [scrollbar-color:transparent_transparent]",
          "hover:[scrollbar-color:#DCDCD8_transparent] focus-within:[scrollbar-color:#DCDCD8_transparent]",
          // the fade: starts earlier on small screens, later on wide ones
          "[mask-image:linear-gradient(to_right,black_70%,transparent)]",
          "md:[mask-image:linear-gradient(to_right,black_80%,transparent)]",
          "xl:[mask-image:linear-gradient(to_right,black_88%,transparent)]",
          // a pill reached with Tab scrolls fully out of the faded edge
          "scroll-pr-[30%] md:scroll-pr-[20%] xl:scroll-pr-[12%]",
        )}
      >
        {groups.map((group, groupIndex) => (
          <div
            key={group.param}
            className={cn(
              "flex shrink-0 items-center gap-1.5",
              groupIndex > 0 && "ml-3",
            )}
          >
            <span
              id={`filter-${group.param}`}
              className="mr-1 shrink-0 text-xs text-[#8A8A86]"
            >
              {group.label}
            </span>
            {group.options.map((option) => {
              const active = searchParams[group.param] === option.value;
              return (
                <Link
                  key={option.value}
                  href={toggleHref(
                    basePath,
                    searchParams,
                    group.param,
                    option.value,
                  )}
                  scroll={false}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "inline-flex h-7.5 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] whitespace-nowrap transition-colors",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2340E8]",
                    active
                      ? "bg-[#F3F3F0] pr-2.5 font-medium text-[#141414]"
                      : "text-[#4A4A46] ring-1 ring-[#E6E6E2] ring-inset hover:bg-[#F7F7F5] hover:text-[#141414]",
                  )}
                >
                  {option.label}
                  {active && (
                    <X aria-hidden className="size-3" strokeWidth={2.2} />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
