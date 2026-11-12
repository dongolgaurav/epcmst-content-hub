// The one password rule, shared by creating an account and choosing a new
// password. Kept out of the "use server" files, which may only export functions.
export const MIN_PASSWORD_LENGTH = 8;

export function checkNewPassword(password: string, confirm?: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (confirm !== undefined && password !== confirm) return "The two passwords do not match.";
  return null;
}
