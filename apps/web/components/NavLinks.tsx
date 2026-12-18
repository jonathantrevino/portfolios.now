"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Home,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  Wrench,
  type LucideIcon,
} from "lucide-react";

type SubLink = { label: string; href: string; count?: string };

type NavLink = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Only shown while you're inside this section. */
  children?: SubLink[];
};

const links: NavLink[] = [
  {
    label: "Portfolios",
    href: "/portfolios",
    icon: LayoutGrid,
    children: [
      { label: "All roles", href: "/portfolios", count: "1,235" },
      { label: "Designers", href: "/portfolios/designers", count: "412" },
      { label: "Developers", href: "/portfolios/developers", count: "368" },
      {
        label: "Motion designers",
        href: "/portfolios/motion-designers",
        count: "124",
      },
      { label: "Illustrators", href: "/portfolios/illustrators", count: "151" },
      {
        label: "Photographers",
        href: "/portfolios/photographers",
        count: "97",
      },
      { label: "Creatives", href: "/portfolios/creatives", count: "83" },
    ],
  },
  { label: "Components", href: "/components", icon: LayoutTemplate },
  { label: "Palettes", href: "/palettes", icon: Palette },
  { label: "Tools", href: "/tools", icon: Wrench },
  { label: "Guides", href: "/guides", icon: BookOpen },
];

/** "/" only matches itself; every other section also matches its sub-pages. */
function isInSection(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="flex gap-0.5">
      {links.map(({ label, href, icon: Icon, children }) => {
        const inSection = isInSection(pathname, href);
        // A section with sub-links highlights the sub-link instead (e.g. "All roles").
        const highlighted = pathname === href && !children;

        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`flex min-h-9 items-center gap-[11px] rounded-[10px] px-2.5 text-sm font-medium transition-colors ${
                highlighted
                  ? "bg-[#F3F3F0] text-[#141414]"
                  : inSection
                    ? "text-[#141414] hover:bg-[#F7F7F5]"
                    : "text-[#3D3D3A] hover:bg-[#F7F7F5] hover:text-[#141414]"
              }`}
            >
              <Icon
                aria-hidden="true"
                size={17}
                strokeWidth={1.8}
                className="shrink-0"
              />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
