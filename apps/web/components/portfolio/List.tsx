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
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-7 gap-y-10">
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
    </>
  );
}
