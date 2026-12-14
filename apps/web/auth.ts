import NextAuth from "next-auth";
import Cognito from "next-auth/providers/cognito";

function decodeJwt(jwt: string) {
  const payload = jwt.split(".")[1];
  if (!payload) {
    throw new Error("Invalid JWT: missing payload");
  }
  return JSON.parse(Buffer.from(payload, "base64url").toString());
}

async function refreshAccessToken(refreshToken: string) {
  const res = await fetch(`${process.env.COGNITO_LOGIN_DOMAIN}/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization:
        "Basic " +
        Buffer.from(
          `${process.env.AUTH_COGNITO_ID}:${process.env.AUTH_COGNITO_SECRET}`,
        ).toString("base64"),
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) throw new Error("refresh failed");
  return (await res.json()) as {
    access_token: string;
    id_token: string;
    expires_in: number;
  };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Cognito],
  session: { maxAge: 7 * 24 * 60 * 60 }, // 7 days, matching the refresh token
  callbacks: {
    async jwt({ token, account, profile }) {
      // 1. Right after signing in: save everything from Cognito
      if (account && profile) {
        return {
          ...token,
          groups: (profile["cognito:groups"] as string[] | undefined) ?? [],
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at, // seconds since 1970
        };
      }

      // 2. Access token still valid (with a 60-second safety margin): use it
      if (Date.now() / 1000 < (token.expiresAt as number) - 60) {
        return token;
      }

      // 3. Expired: refresh, and re-read groups so role changes take effect
      try {
        const fresh = await refreshAccessToken(token.refreshToken as string);
        const claims = decodeJwt(fresh.id_token);
        return {
          ...token,
          groups: (claims["cognito:groups"] as string[] | undefined) ?? [],
          accessToken: fresh.access_token,
          expiresAt: Math.floor(Date.now() / 1000) + fresh.expires_in,
          error: undefined,
        };
      } catch {
        // Refresh failed (revoked or expired): end the session
        return null;
      }
    },
    async session({ session, token }) {
      session.user.groups = (token.groups as string[]) ?? [];
      session.accessToken = token.accessToken as string | undefined;
      session.error = token.error as string | undefined;
      return session;
    },
  },
});
