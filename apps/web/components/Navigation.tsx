import { ButtonLink } from "./Button";
import { Wordmark } from "./Wordmark";
import { auth } from "@/auth";
import { MobileNavigation } from "./MobileNavigation";
import { Home, LayoutGrid, LucideIcon, Plus, Wrench } from "lucide-react";
import { NavLinks } from "./NavLinks";
import Link from "next/link";

export async function Navigation() {
  const session = await auth();
  const isAdmin = session?.user.groups?.includes("admins") ?? false;
  console.log(session);
  return (
    <nav className="flex justify-between items-center py-3">
      <div className="flex gap-5.5 items-center">
        <Wordmark />
        <NavLinks />
      </div>
      <div className="mt-auto flex items-center gap-2.5">
        <Link
          href="/how-we-collect-portfolios"
          className="px-2.5 text-xs text-[#6B6B67] transition-colors hover:text-[#141414]"
        >
          How we collect portfolios
        </Link>
        <div className="flex gap-2">
          <ButtonLink
            href="/submit-portfolio"
            className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[11px] bg-[#2340E8] text-sm font-semibold text-white transition-colors hover:bg-[#1A30B8]"
          >
            <Plus aria-hidden="true" size={16} strokeWidth={2} />
            Submit a portfolio
          </ButtonLink>
          {isAdmin && (
            <Link
              href="/admin"
              className="flex min-h-10 items-center rounded-[11px] bg-[#F3F3F0] px-3 text-sm font-semibold text-[#141414] transition-colors hover:bg-[#ECECE8]"
            >
              Admin
            </Link>
          )}
        </div>
        <MobileNavigation />
      </div>
    </nav>
  );
}
