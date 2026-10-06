import { signIn } from "@/auth";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 text-slate-100">
      <div className="text-center">
        <h1 className="text-2xl font-semibold">EPCMst Content Ops Hub</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in with Google to research, draft, and publish content.
        </p>
      </div>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/dashboard" });
        }}
      >
        <button
          type="submit"
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-white"
        >
          Continue with Google
        </button>
      </form>
    </main>
  );
}
