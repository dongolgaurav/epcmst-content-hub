import brand from "@content-hub/design-tokens/brand.json";
import { ForgotPasswordForm } from "../../components/ForgotPasswordForm";

// Ask for a password reset link. Open to signed-out visitors.
export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const { error } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-light px-6">
      <div className="w-full max-w-sm space-y-6">
        <p className="text-center text-lg font-bold tracking-heading text-charcoal">{brand.wordmark}</p>
        <ForgotPasswordForm linkExpired={error === "expired"} />
      </div>
    </main>
  );
}
