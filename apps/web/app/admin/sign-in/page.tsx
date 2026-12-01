import { signIn } from "@/auth";
import { Button } from "@/components/Button";

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-100 flex-col justify-center gap-6 px-6">
      <h1 className="font-heading text-4xl font-semibold">Sign in</h1>
      <p className="text-muted">Sign in to manage portfolios and listings.</p>
      <form
        action={async () => {
          "use server";
          await signIn("cognito", { redirectTo: "/admin" });
        }}
      >
        <Button type="submit" size="lg" className="w-full">
          Continue to sign in
        </Button>
      </form>
    </main>
  );
}
