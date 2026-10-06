"use server";

import { redirect } from "next/navigation";
import { verifySession } from "@/lib/dal";
import { db } from "@/lib/db";
import { contentItems, regionEnum, sectorEnum } from "@/lib/db/schema";

export async function createDraftContentItem(formData: FormData) {
  const session = await verifySession();

  const seedTopic = String(formData.get("seedTopic") ?? "").trim();
  const sector = String(formData.get("sector") ?? "");
  const region = String(formData.get("region") ?? "");
  const city = String(formData.get("city") ?? "").trim() || null;

  if (!seedTopic) {
    throw new Error("Seed topic is required.");
  }
  if (!sectorEnum.includes(sector as (typeof sectorEnum)[number])) {
    throw new Error("Invalid sector.");
  }
  if (!regionEnum.includes(region as (typeof regionEnum)[number])) {
    throw new Error("Invalid region.");
  }

  const [item] = await db
    .insert(contentItems)
    .values({
      seedTopic,
      sector: sector as (typeof sectorEnum)[number],
      region: region as (typeof regionEnum)[number],
      city,
      title: seedTopic,
      source: "manual",
      status: "draft",
      ownerId: session.user.id,
    })
    .returning({ id: contentItems.id });

  redirect(`/dashboard/${item.id}`);
}
