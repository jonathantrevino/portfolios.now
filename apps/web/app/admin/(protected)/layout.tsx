import { Button } from "@/components/Button";
import { TopWordmark } from "@/components/Wordmark";
import { requireAdmin } from "@/lib/auth/require-admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <div>
      <div className="flex justify-between items-center">
        <TopWordmark />
        <form action={"/admin/sign-out"} method="POST">
          <Button size="sm" variant="ghost" type="submit">
            Sign Out
          </Button>
        </form>
      </div>
    </div>
  );
}
