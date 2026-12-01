import { NextResponse } from "next/server";
import { signOut } from "@/auth";

export async function POST() {
  // 1. Clear our session cookie
  await signOut({ redirect: false });

  // 2. Send the browser to Cognito's logout, which sends it back to our sign-in page
  const url = new URL(`${process.env.COGNITO_LOGIN_DOMAIN}/logout`);
  url.searchParams.set("client_id", process.env.AUTH_COGNITO_ID!);
  url.searchParams.set(
    "logout_uri",
    `${process.env.AUTH_URL ?? "http://localhost:3000"}/admin/sign-in`,
  );

  return NextResponse.redirect(url, 303);
}
