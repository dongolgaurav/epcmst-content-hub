// "Run now": starts the automatic news run straight away, for a signed-in
// person. The same run happens each morning on a schedule (api/cron/auto-run).
import { NextResponse } from "next/server";
import { runAutomaticSearch } from "@/lib/news-agent/auto-run";
import { getCurrentUser } from "@/lib/session";

// Searching every topic, scoring and drafting can take a couple of minutes.
export const maxDuration = 300;

export async function POST() {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  try {
    return NextResponse.json(await runAutomaticSearch("button"));
  } catch (error) {
    console.warn("Automatic run failed:", error instanceof Error ? error.message : "unknown error");
    return NextResponse.json({ error: "The automatic search could not run. Try again in a moment." }, { status: 500 });
  }
}
