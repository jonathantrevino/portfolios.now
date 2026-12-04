"use server";

import { apiFetch } from "@/lib/api";
import { ActionResult } from "@/lib/result";
import { headers } from "next/headers";

type Submission = { id: string; status: string };
export async function submitPortfolio(
  url: string,
): Promise<ActionResult<Submission>> {
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for");
  const clientIp =
    forwardedFor?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    (process.env.NODE_ENV === "development" ? "127.0.0.1" : "");
  console.log("client ip:", clientIp, "forwarded-for:", forwardedFor);
  return apiFetch<Submission>("/submit", {
    method: "POST",
    headers: {
      ...(clientIp && { "X-CLIENT-IP": clientIp }),
    },
    body: JSON.stringify({ url }),
  });
}
