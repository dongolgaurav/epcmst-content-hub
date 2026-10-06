import { defineConfig } from "drizzle-kit";

// Generates SQL from src/db/schema.ts into the repo's supabase/migrations/.
// Nothing here applies a migration. Applying one is a separate, deliberate step.
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "../../supabase/migrations",
  dialect: "postgresql",
});
