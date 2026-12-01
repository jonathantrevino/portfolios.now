import Link from "next/link";
import { ButtonLink } from "./Button";
import { Wordmark } from "./Wordmark";
import { auth } from "@/auth";
import { MobileNavigation } from "./MobileNavigation";

export async function Navigation() {
  const session = await auth();
  const isAdmin = session?.user.groups?.includes("admins") ?? false;
  return (
    <nav className="max-w-300 h-18 mx-auto flex justify-between items-center gap-20 px-6">
      <div className="flex items-center gap-10">
        <Wordmark />
        <li className="md:flex hidden gap-4 list-none font-sans font-medium text-[15px]">
          <Link href="/blog" className="text-ink!">
            Blog
          </Link>
        </li>
      </div>
      <div className="flex gap-2">
        <ButtonLink href="/submit-portfolio">Submit Portfolio</ButtonLink>
        {isAdmin && (
          <ButtonLink href="/admin" variant="secondary">
            Admin
          </ButtonLink>
        )}
        <MobileNavigation />
      </div>
    </nav>
  );
}
