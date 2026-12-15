import { ButtonLink } from "./Button";
import { Wordmark } from "./Wordmark";
import { auth } from "@/auth";
import { MobileNavigation } from "./MobileNavigation";
import { Home, LayoutGrid, LucideIcon, Wrench } from "lucide-react";

type SubLink = {
  label: string;
  href: string;
};

type Link = {
  label: string;
  href: string;
  icon: LucideIcon;
  children?: SubLink[];
};

const links: Link[] = [
  { label: "Home", href: "/", icon: Home },
  {
    label: "Portfolios",
    href: "/portfolios",
    icon: LayoutGrid,
    children: [
      { label: "Developers", href: "/portfolios/developers" },
      { label: "Designers", href: "/portfolios/designers" },
      { label: "Motion Designers", href: "/portfolios/motion-designers" },
      { label: "Illustrators", href: "/portfolios/illustrators" },
      { label: "Photographers", href: "/portfolios/photographers" },
      { label: "Creatives", href: "/portfolios/creatives" },
    ],
  },
  {
    label: "Tools",
    href: "/tools",
    icon: Wrench,
  },
];

export async function Navigation() {
  const session = await auth();
  const isAdmin = session?.user.groups?.includes("admins") ?? false;
  console.log(session);
  return (
    <nav className="w-62 gap-20 pt-5.5 pb-5 px-4 space-y-5.5">
      <Wordmark />
      <ul className=" list-none font-sans font-medium text-[15px]">
        {links.map((link, index) => {
          const Icon = link.icon;
          return (
            <li key={index}>
              <ButtonLink
                size="sm"
                href={link.href}
                variant={index === 0 ? "soft" : "ghost"}
                className={`w-full! justify-start text-[15px] ${index === 0 ? "text-ink" : "text-secondary"}`}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
                {link.label}
              </ButtonLink>

              {link.children && (
                <ul>
                  {link.children.map((item, index) => (
                    <li key={item.label + index}>
                      <ButtonLink
                        size="sm"
                        href={item.href}
                        variant="ghost"
                        className="w-full! justify-start pl-10.5 text-[14px] text-subtle"
                      >
                        {item.label}
                      </ButtonLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      <div className="flex gap-2">
        <ButtonLink href="/submit-portfolio" size="sm">
          Submit a portfolio
        </ButtonLink>
        {isAdmin && (
          <ButtonLink href="/admin" variant="secondary" size="sm">
            Admin
          </ButtonLink>
        )}
        <MobileNavigation />
      </div>
    </nav>
  );
}
