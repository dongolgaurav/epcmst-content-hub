// The daily schedule calls this (see vercel.json). Nobody is signed in, so it
// checks a shared secret instead: Vercel sends "Authorization: Bearer <CRON_SECRET>".
// Without CRON_SECRET set, the route refuses every call.
import { NextResponse } from "next/server";
import { runAutomaticSearch } from "@/lib/news-agent/auto-run";

export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "The schedule is not set up." }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  }
  try {
    return NextResponse.json(await runAutomaticSearch("schedule"));
  } catch (error) {
    console.warn("Scheduled automatic run failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "The automatic search could not run." }, { status: 500 });
  }
}
