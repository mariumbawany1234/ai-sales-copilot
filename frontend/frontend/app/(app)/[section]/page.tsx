import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";

const sections = ["email", "meeting", "crm", "contacts", "deals", "history", "settings"];

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.includes(section)) notFound();
  return <Card className="py-16 text-center text-zinc-400">This page is being built in the next stage.</Card>;
}
