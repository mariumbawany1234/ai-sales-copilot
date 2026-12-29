"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import type { Row } from "@/lib/crm";
import type { Meeting } from "@/types";

export function ApplyUpdate({ meeting }: { meeting: Meeting }) {
  const [deals, setDeals] = useState<Row[]>([]);
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get<Row[]>("/crm/deals?limit=200").then((r) => setDeals(r.data)).catch((e) => toast.error(errorMessage(e)));
  }, []);

  async function apply() {
    const deal = deals.find((d) => d.id === id);
    if (!deal) return;
    const { stage, next_step, follow_up_date } = meeting.crm_update;
    setBusy(true);
    try {
      const res = await api.put<Row>(`/crm/deal/${id}`, {
        ...deal,
        stage: stage ?? deal.stage,
        next_step: next_step.slice(0, 500),
        follow_up_date: /^\d{4}-\d{2}-\d{2}$/.test(follow_up_date ?? "") ? follow_up_date : deal.follow_up_date,
      });
      setDeals(deals.map((d) => (d.id === id ? res.data : d)));
      await api.post("/crm/activity", { deal_id: id, type: "meeting", summary: meeting.summary.slice(0, 2000) });
      toast.success("Deal updated and meeting logged.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  if (!deals.length) return <p className="text-zinc-500">Create a deal to save this update.</p>;

  return (
    <div className="flex flex-wrap gap-2 pt-2">
      <select className="field min-w-40 flex-1" aria-label="Deal" value={id} onChange={(e) => setId(e.target.value)}>
        <option value="">Choose a deal</option>
        {deals.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
      </select>
      <Button disabled={!id || busy} onClick={apply}>{busy ? "Saving…" : "Apply to deal"}</Button>
    </div>
  );
}
