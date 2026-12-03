// Keeps the Supabase session fresh and sends signed-out visitors to /login.
// Pages and API routes also check the session themselves: this is the first
// gate, not the only one.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isApi = path.startsWith("/api");
  // Open to signed-out visitors: signing in, asking for a password reset, and
  // the page the emailed link lands on (it signs the person in for the reset),
  // the page GitHub sign-in returns to, and the scheduled jobs, which check
  // their own secret instead of a session.
  const publicPaths = ["/login", "/forgot-password", "/auth/confirm", "/auth/callback", "/api/cron", "/welcome", "/privacy"];
  const isPublic = publicPaths.some((p) => path === p || path.startsWith(`${p}/`));
  // The landing page: signed-out visitors to "/" see it at the same address.
  if (!user && path === "/") return NextResponse.rewrite(new URL("/welcome", request.url));
  if (!user && !isPublic) {
    // API calls get a plain 401 they can show, not a redirect to a web page.
    if (isApi) return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // A signed-in person has no reason to see the login page.
  if (user && path.startsWith("/login")) return NextResponse.redirect(new URL("/", request.url));

  return response;
}

// The icons and the home-screen manifest must load without signing in: a phone
// asks for them before and outside any session. They hold no private data.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icon|apple-icon).*)"],
};
