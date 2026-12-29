"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api";

interface Item {
  id: string;
  kind: string;
  created_at: string;
  output: {
    subject?: string;
    body?: string;
    summary?: string;
    next_action?: string;
    reason?: string;
    action_items?: { task: string }[];
  };
}

export default function HistoryPage() {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    api.get<Item[]>("/history?limit=50")
      .then((r) => setItems(r.data))
      .catch((e) => { setItems([]); toast.error(errorMessage(e)); });
  }, []);

  return (
    <>
      <PageHeader title="History" text="Your latest AI drafts. Click one to open it." />
      {!items && <Card className="h-40 animate-pulse" />}
      {items?.length === 0 && <Card className="py-12 text-center text-sm text-zinc-500">Nothing yet. Generate an email to start.</Card>}
      <div className="space-y-3">
        {items?.map(({ id, kind, created_at, output: o }) => (
          <Card key={id}>
            <details>
              <summary className="cursor-pointer">
                <span className="mr-2 rounded-full bg-indigo-500/15 px-2 py-1 text-xs capitalize text-indigo-300">{kind.replace("_", " ")}</span>
                <span className="text-sm">{o.subject ?? o.next_action ?? o.summary?.slice(0, 80) ?? "Action items"}</span>
                <span className="ml-2 text-xs text-zinc-500">{new Date(created_at).toLocaleString()}</span>
              </summary>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-300">
                {o.body ?? o.summary ?? o.reason ?? o.action_items?.map((a) => `• ${a.task}`).join("\n")}
              </p>
            </details>
          </Card>
        ))}
      </div>
    </>
  );
}
