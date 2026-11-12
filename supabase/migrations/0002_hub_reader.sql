-- A read-only database login for the public news site (the hub).
-- Written by hand, like 0001. It only adds a login and rules; it changes no data.
--
-- What the public site may do, and nothing more:
--   * read only published articles (a security rule enforces this in the database,
--     as well as the code in packages/core/src/read/public.ts)
--   * read only the columns it shows or needs to join (not who approved, notes, ids
--     of ideas, or timestamps of edits)
--   * read workspace names so it can find its own workspace
-- It cannot read drafts, rejected items, news items, story ideas, reviews or users,
-- and it cannot write anything.
--
-- The login is created WITHOUT a password, so nobody can sign in with it until the
-- owner sets one in Supabase: ALTER ROLE hub_reader WITH PASSWORD '<choose one>';
-- The password never goes in this repository.

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'hub_reader') THEN
    CREATE ROLE hub_reader WITH LOGIN NOINHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO hub_reader;

-- Column-level access: only what the public pages show, plus what the join needs.
GRANT SELECT (workspace_id, stream, slug, title, description, body, frontmatter, target_keywords, source_url, status, published_at)
  ON public.content_item TO hub_reader;
GRANT SELECT (id, slug) ON public.workspace TO hub_reader;

-- Row Level Security is already on for both tables (migration 0001). These rules
-- decide which rows the hub login can see.
CREATE POLICY "hub reads published articles" ON public.content_item
  FOR SELECT TO hub_reader USING (status = 'published');
CREATE POLICY "hub reads workspaces" ON public.workspace
  FOR SELECT TO hub_reader USING (true);
