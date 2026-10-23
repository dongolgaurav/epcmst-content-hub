-- Turns on Row Level Security (RLS) for every table and adds simple rules.
-- Written by hand, not generated from schema.ts, because Drizzle does not
-- describe these rules here. It only adds rules and changes no data. Run it
-- once: creating a rule that already exists is an error.
--
-- With RLS on and no rule, nobody using the public key can do anything. The
-- rules below open up the minimum:
--   * People can see and change only their own user row.
--   * People can see and write only their own reviews, and see only their own
--     activity.
--   * Signed-in people can read the shared content tables.
--   * Nobody can write the shared content tables from the browser. The
--     dashboard server writes them with the owner connection, which RLS does
--     not apply to.
-- Rules that business logic needs (who may publish) stay in code, in
-- packages/core/src/publish/invariant.ts, not here.
--
-- When the hub's read-only database role is created, add a SELECT rule for
-- that role on published content_item rows. It has no rule yet.

ALTER TABLE "public"."app_user" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."workspace" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."keyword_category" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."keyword" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."signal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."opportunity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."content_item" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."social_variant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."review" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."publish_record" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."keyword_coverage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."activity" ENABLE ROW LEVEL SECURITY;

-- Your own user row
CREATE POLICY "own user row: read" ON "public"."app_user"
  FOR SELECT TO authenticated USING (auth_user_id = (SELECT auth.uid()));
CREATE POLICY "own user row: create" ON "public"."app_user"
  FOR INSERT TO authenticated WITH CHECK (auth_user_id = (SELECT auth.uid()));
CREATE POLICY "own user row: update" ON "public"."app_user"
  FOR UPDATE TO authenticated
  USING (auth_user_id = (SELECT auth.uid()))
  WITH CHECK (auth_user_id = (SELECT auth.uid()));

-- Your own decisions and activity
CREATE POLICY "own reviews: read" ON "public"."review"
  FOR SELECT TO authenticated
  USING (reviewer_id IN (SELECT id FROM "public"."app_user" WHERE auth_user_id = (SELECT auth.uid())));
CREATE POLICY "own reviews: create" ON "public"."review"
  FOR INSERT TO authenticated
  WITH CHECK (reviewer_id IN (SELECT id FROM "public"."app_user" WHERE auth_user_id = (SELECT auth.uid())));
CREATE POLICY "own activity: read" ON "public"."activity"
  FOR SELECT TO authenticated
  USING (actor_id IN (SELECT id FROM "public"."app_user" WHERE auth_user_id = (SELECT auth.uid())));

-- Shared content: any signed-in person can read, nobody can write from the browser
CREATE POLICY "signed-in read" ON "public"."workspace" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."keyword_category" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."keyword" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."signal" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."opportunity" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."content_item" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."social_variant" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."publish_record" FOR SELECT TO authenticated USING (true);
CREATE POLICY "signed-in read" ON "public"."keyword_coverage" FOR SELECT TO authenticated USING (true);
