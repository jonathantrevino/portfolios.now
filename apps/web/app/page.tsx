import { PortfolioList } from "@/components/portfolio/List";
import { Footer } from "@/components/Footer";
import Filters from "@/components/Filters";

export default function Home() {
  return (
    <div>
      <Filters />
      <PortfolioList category="" filter="" view="" />
      <Footer />
    </div>
  );
}
