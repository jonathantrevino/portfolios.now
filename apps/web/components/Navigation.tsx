import { ButtonLink } from "./Button";
import { Wordmark } from "./Wordmark";
import { auth } from "@/auth";
import { MobileNavigation } from "./MobileNavigation";

export async function Navigation() {
  const session = await auth();
  const isAdmin = session?.user.groups?.includes("admins") ?? false;
  console.log(session);
  return (
    <nav className="max-w-300 h-18 mx-auto flex justify-between items-center gap-20 px-6">
      <div className="flex items-center gap-7">
        <Wordmark />
        <ul className="md:flex hidden gap-1 list-none font-sans font-medium text-[15px]">
          <li>
            <ButtonLink
              size="sm"
              href="/blog"
              variant="soft"
              className="rounded-full!"
            >
              Portfolios
            </ButtonLink>
          </li>
          <li>
            <ButtonLink
              size="sm"
              href="/blog"
              variant="ghost"
              className="rounded-full!"
            >
              Blog
            </ButtonLink>
          </li>
        </ul>
      </div>
      <div className="flex gap-2">
        <ButtonLink href="/submit-portfolio" size="sm">
          Submit Portfolio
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
