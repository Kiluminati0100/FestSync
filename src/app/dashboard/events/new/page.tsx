import { db } from "@/lib/db";
import { EventForm } from "@/components/festsync/event-form";

export const dynamic = "force-dynamic";

export default async function NewEventPage() {
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  return <EventForm mode="new" categories={categories} />;
}