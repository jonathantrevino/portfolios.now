import "server-only";
import { ok, fail, type ActionResult } from "./result";

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<ActionResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${process.env.API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Secret": process.env.INTERNAL_API_SECRET ?? "",
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    return fail("We couldn’t reach the server. Try again in a moment.");
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    return fail(body?.error ?? "Something went wrong. Try again.");
  }

  return ok(body as T);
}
