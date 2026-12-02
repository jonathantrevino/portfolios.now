"use client";
import { Menu, X, Link } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "./Button";
import { Wordmark } from "./Wordmark";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const links = [{ href: "/blog", label: "Blog" }];

  return (
    <div className="md:hidden block">
      <Button variant="ghost" onClick={() => setOpen(!open)}>
        <Menu size={18} />
      </Button>
      {open && (
        <div className="absolute top-0 left-0 w-screen h-screen bg-white px-6 flex flex-col z-10">
          <div className="flex flex-col flex-1">
            <div className="flex justify-between items-center h-18">
              <Wordmark />

              <Button variant="ghost" onClick={() => setOpen(!open)}>
                <X size={18} />
              </Button>
            </div>
            <ul className="flex flex-col gap-1">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={close}
                    className="flex min-h-14 items-center rounded-xl px-3 font-heading text-[26px] font-semibold tracking-[-0.02em] text-ink hover:bg-surface"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="pb-8">
            <ButtonLink
              variant="primary"
              href="/submit-portfolio"
              className="w-full!"
            >
              Submit Portfolio
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
