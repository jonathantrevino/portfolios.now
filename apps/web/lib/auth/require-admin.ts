import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();

  if (!session || session.error === "RefreshTokenError") {
    redirect("/admin/sign-in");
  }
  if (!session.user.groups.includes("admins")) {
    redirect("/");
  }
  return session;
}
