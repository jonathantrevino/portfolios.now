import Filters from "@/components/Filters";
import { PortfolioList } from "@/components/portfolio/List";
import ViewSwitch from "@/components/ViewSwitch";

const groups = [
  {
    param: "role",
    label: "Roles",
    options: [
      { label: "Designers", value: "designers" },
      { label: "Developers", value: "developers" },
      { label: "Motion designers", value: "motion-designers" },
      { label: "Illustrators", value: "illustrators" },
      { label: "Photographers", value: "photographers" },
      { label: "Creatives", value: "creatives" },
    ],
  },
  {
    param: "style",
    label: "Styles",
    options: [
      "Minimal",
      "Dark",
      "Light",
      "Serif",
      "Colorful",
      "Editorial",
      "Experimental",
      "Playful",
      "Warm",
    ].map((s) => ({ label: s, value: s.toLowerCase() })),
  },
];

export default async function PortfoliosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <>
      <Filters
        basePath="/portfolios"
        groups={groups}
        searchParams={params}
        aside={<ViewSwitch basePath="/portfolios" searchParams={params} />}
      />
      <PortfolioList category="" filter="" view="" />
    </>
  );
}
