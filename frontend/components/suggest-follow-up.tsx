"use client";

import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api";
import type { Row } from "@/lib/crm";

interface Suggestion {
  next_action: string;
  follow_up_date: string;
  reason: string;
}

export function SuggestFollowUp() {
  const [deals, setDeals] = useState<Row[]>([]);
  const [id, setId] = useState("");
  const [tip, setTip] = useState<Suggestion | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api.get<Row[]>("/crm/deals?limit=200").then((r) => setDeals(r.data)).catch((e) => toast.error(errorMessage(e)));

  async function suggest() {
    setBusy(true);
    try {
      setTip((await api.post<Suggestion>("/crm/suggest-follow-up", { deal_id: id })).data);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => void load(), []);

  return (
    <Card className="mb-4 space-y-3">
      <h2 className="font-medium">AI follow-up suggestion</h2>
      <div className="flex flex-wrap gap-2">
        <select className="field min-w-40 flex-1" aria-label="Deal" value={id} onFocus={load} onChange={(e) => { setId(e.target.value); setTip(null); }}>
          <option value="">Choose a deal</option>
          {deals.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
        <Button disabled={!id || busy} onClick={suggest}><Sparkles size={16} />{busy ? "Thinking…" : "Suggest"}</Button>
      </div>
      {tip && (
        <div className="text-sm">
          <p>{tip.next_action}</p>
          <p className="text-indigo-300">Recommended date: {tip.follow_up_date}</p>
          <p className="text-zinc-400">{tip.reason}</p>
        </div>
      )}
    </Card>
  );
}
