"use client";
import { Monitor, Smartphone } from "lucide-react";
import { Button } from "../Button";
import { PortfolioPreview, PortfolioPreviewAdd } from "./Preview";

type PortfolioListProps = {
  category: string;
  filter: string;
  view: string;
};
export function PortfolioList({ category, filter, view }: PortfolioListProps) {
  return (
    <div className="px-10">
      {/* Header */}
      <div className="flex justify-between items-center">
        <span className="flex gap-3 items-center">
          <h2 className="font-semibold text-ink text-[22px]">Recently Added</h2>
          <p className="font-inter text-[14px] text-muted">(24 portfolios)</p>
        </span>
        <span className="flex gap-5 items-center">
          <div className="flex gap-2">
            <Button variant="soft" size="sm">
              Recent
            </Button>
            <Button variant="secondary" size="sm">
              Popular
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="soft" size="sm">
              <Monitor size={18} />
            </Button>
            <Button variant="secondary" size="sm">
              <Smartphone size={18} />
            </Button>
          </div>
        </span>
      </div>
      {/* Previews */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-7 gap-y-10 py-4">
        <PortfolioPreview
          href=""
          siteUrl=""
          name="Jonathan Trevino"
          src=""
          alt=""
        />
        <PortfolioPreview
          href=""
          siteUrl=""
          name="Jonathan Trevino"
          src=""
          alt=""
        />
        <PortfolioPreview
          href=""
          siteUrl=""
          name="Jonathan Trevino"
          src=""
          alt=""
        />
        <PortfolioPreviewAdd onClick={() => {}} />
      </div>
      <div className="pt-6 w-fit mx-auto">
        <Button variant="secondary">Load More</Button>
      </div>
    </div>
  );
}
