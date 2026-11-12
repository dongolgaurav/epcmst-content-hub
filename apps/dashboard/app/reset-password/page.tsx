import brand from "@content-hub/design-tokens/brand.json";
import { ResetPasswordForm } from "../../components/ResetPasswordForm";

// Choose a new password. The sign-in gate lets only a signed-in person reach
// this page, which is what the emailed link provides.
export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-light px-6">
      <div className="w-full max-w-sm space-y-6">
        <p className="text-center text-lg font-bold tracking-heading text-charcoal">{brand.wordmark}</p>
        <ResetPasswordForm />
      </div>
    </main>
  );
}
