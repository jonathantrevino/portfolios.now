"use client";
import Image from "next/image";
import Link from "next/link";
import { Button } from "../Button";
import { Plus } from "lucide-react";

type PortfolioPreviewProps = {
  href: string; // page on portfolios.now
  siteUrl: string; // the actual portfolio
  name: string;
  src: string; // desktop screenshot
  mobileSrc?: string; // mobile screenshot
  alt: string;
  view?: "desktop" | "mobile";
};

export function PortfolioPreview({
  href,
  siteUrl,
  name,
  src,
  mobileSrc,
  alt,
  view = "desktop",
}: PortfolioPreviewProps) {
  const isMobile = view === "mobile" && mobileSrc;

  return (
    <div className="group space-y-3.5">
      <div className="relative">
        <Link
          href={href}
          className={[
            "flex aspect-4/3 justify-center overflow-hidden rounded-2xl bg-fill",
            isMobile ? "px-0 py-[7%]" : "px-[11%] py-[13%]",
          ].join(" ")}
        >
          <div
            className={[
              "relative h-full overflow-hidden bg-white",
              "shadow-[0_10px_28px_rgba(20,20,20,0.10)]",
              "transition-transform duration-250 ease-out group-hover:scale-[1.02]",
              isMobile ? "aspect-9/19 rounded-[14px]" : "w-full rounded-lg",
            ].join(" ")}
          >
            {/* Temporary */}
            {src ? (
              <Image
                src={isMobile ? mobileSrc : src}
                alt={alt}
                fill
                sizes={isMobile ? "160px" : "(min-width: 1024px) 25vw, 90vw"}
                className="object-cover object-top"
              />
            ) : (
              <div className="(min-width: 1024px) 25vw, 90vw"></div>
            )}
          </div>
        </Link>
      </div>

      <div>
        <p className="font-inter font-semibold text-ink">{name}</p>
        <p className="font-inter text-[14px] text-muted">
          Software Developer at Nowhere
        </p>
      </div>
    </div>
  );
}

type PortfolioPreviewAddProps = {
  onClick: () => void; // opens the "How it works" modal
  view?: "desktop" | "mobile";
};

export function PortfolioPreviewAdd({
  onClick,
  view = "desktop",
}: PortfolioPreviewAddProps) {
  const isMobile = view === "mobile";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={[
        "group flex w-full cursor-pointer flex-col gap-3.5 text-left",
        "rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand",
      ].join(" ")}
    >
      <span
        className={[
          "flex aspect-4/3 w-full justify-center overflow-hidden rounded-2xl bg-fill",
          isMobile ? "px-0 py-[7%]" : "px-[11%] py-[13%]",
        ].join(" ")}
      >
        <span
          className={[
            "flex h-full flex-col items-center justify-center gap-2.5 bg-white p-3",
            "shadow-[0_10px_28px_rgba(20,20,20,0.08)]",
            "transition-transform duration-250 ease-out group-hover:scale-[1.02]",
            isMobile ? "aspect-9/19 rounded-[14px]" : "w-full rounded-lg",
          ].join(" ")}
        >
          <span
            aria-hidden="true"
            className="flex size-11 items-center justify-center rounded-full bg-fill text-ink"
          >
            <Plus size={20} strokeWidth={2.2} />
          </span>
          <span className="text-center text-[13px] font-medium text-muted">
            Your portfolio here
          </span>
        </span>
      </span>

      <span className="flex flex-col gap-0.5">
        <span className="font-inter text-[15px] font-semibold text-ink">
          Add your portfolio
        </span>
        <span className="truncate font-inter text-[14px] text-muted">
          Upload once. Updated automatically.
        </span>
      </span>
    </button>
  );
}
