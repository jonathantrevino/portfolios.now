import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "./Button";
import { Input } from "./Input";
import { FooterWordmark } from "./FooterWordmark";

type FooterLink = { label: string; href: string };
type FooterGroup = { title: string; links: FooterLink[] };

const footerLinks: FooterGroup[] = [
  {
    title: "Browse",
    links: [
      { label: "All portfolios", href: "/" },
      { label: "Product designers", href: "/?role=product-design" },
      { label: "UX designers", href: "/?role=ux-design" },
      { label: "Brand designers", href: "/?role=brand-design" },
      { label: "Developers", href: "/?role=development" },
      { label: "Creative developers", href: "/?role=creative-development" },
      { label: "Illustrators", href: "/?role=illustration" },
      { label: "Motion designers", href: "/?role=motion" },
      { label: "Photographers", href: "/?role=photography" },
    ],
  },
  {
    title: "Browse by company",
    links: [
      { label: "Apple", href: "/companies/apple" },
      { label: "Amazon", href: "/companies/amazon" },
      { label: "Google", href: "/companies/google" },
      { label: "Meta", href: "/companies/meta" },
      { label: "Microsoft", href: "/companies/microsoft" },
      { label: "Airbnb", href: "/companies/airbnb" },
      { label: "Spotify", href: "/companies/spotify" },
      { label: "Netflix", href: "/companies/netflix" },
      { label: "Stripe", href: "/companies/stripe" },
      { label: "Figma", href: "/companies/figma" },
      { label: "All companies", href: "/companies" },
    ],
  },
  {
    title: "Submit",
    links: [
      { label: "Upload a portfolio", href: "/submit" },
      { label: "Submission guidelines", href: "/guidelines" },
      { label: "Update your listing", href: "/update" },
    ],
  },
  {
    title: "portfolios.now",
    links: [
      { label: "About", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="space-y-14 px-8 pt-12 pb-10 relative isolate">
      {/* Newsletter */}
      <section
        aria-labelledby="newsletter-heading"
        className="flex flex-col gap-4 md:flex-row md:items-end md:gap-12"
      >
        <div>
          <h2
            id="newsletter-heading"
            className="font-heading text-[30px] font-semibold text-ink"
          >
            Inspiration straight to your inbox
          </h2>
          <p className="font-sans text-muted">
            Bi-weekly email with new portfolios. Unsubscribe at any time.
          </p>
        </div>
        <Input
          label="Email address"
          hideLabel
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<Mail size={18} />}
          className="w-full max-w-[323px] [&>div]:rounded-full [&>div]:border-0 [&>div]:bg-fill [&>div]:pl-4.5 [&>div]:pr-1"
          trailing={
            <Button
              type="submit"
              variant="secondary"
              className="m-2 rounded-full! border-0! px-5 shadow-[0_1px_3px_rgba(20,20,20,0.12)]"
            >
              Subscribe
            </Button>
          }
        />
      </section>

      {/* Link groups */}
      {/* <div className="grid grid-cols-2 gap-8 md:grid-cols-4"> */}
      {/*   {footerLinks.map((group) => ( */}
      {/*     <nav */}
      {/*       key={group.title} */}
      {/*       aria-label={group.title} */}
      {/*       className="flex flex-col gap-2.5" */}
      {/*     > */}
      {/*       <h3 className="mb-1 font-sans text-sm font-semibold text-ink"> */}
      {/*         {group.title} */}
      {/*       </h3> */}
      {/*       {group.links.map((link) => ( */}
      {/*         <Link */}
      {/*           key={link.href} */}
      {/*           href={link.href} */}
      {/*           className="font-inter text-sm text-subtle transition-colors hover:text-ink" */}
      {/*         > */}
      {/*           {link.label} */}
      {/*         </Link> */}
      {/*       ))} */}
      {/*     </nav> */}
      {/*   ))} */}
      {/* </div> */}

      {/* Legal */}
      <div className="flex flex-wrap items-center justify-between gap-3 font-inter text-[13px] text-subtle">
        <span>© {new Date().getFullYear()} portfolios.now</span>
        <div className="flex gap-5">
          <Link href="/privacy" className="text-subtle! hover:text-ink!">
            Privacy
          </Link>
          <Link href="/terms" className="text-subtle! hover:text-ink!">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
