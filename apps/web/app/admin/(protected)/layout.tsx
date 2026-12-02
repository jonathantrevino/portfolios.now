import { Button } from "@/components/Button";
import { Wordmark } from "@/components/Wordmark";
import { requireAdmin } from "@/lib/auth/require-admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div>
      <div className="max-w-300 mx-auto flex justify-between items-center px-6 h-18">
        <Wordmark />
        <form action={"/admin/sign-out"} method="POST">
          <Button size="sm" variant="ghost" type="submit">
            Sign Out
          </Button>
        </form>
      </div>
    </div>
  );
}
