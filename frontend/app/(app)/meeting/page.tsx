"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ApplyUpdate } from "@/components/apply-update";
import { EmailResult } from "@/components/email-result";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api";
import type { Meeting } from "@/types";

export default function MeetingPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Meeting | null>(null);
  const [busy, setBusy] = useState(false);
  const valid = text.trim().length >= 20 && text.length <= 15000;

  async function summarize() {
    setBusy(true);
    try {
      setResult((await api.post<Meeting>("/summarize-meeting", { transcript: text })).data);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function readFile(file?: File) {
    if (!file) return;
    if (file.size > 100_000) return void toast.error("Use a text file under 100 KB.");
    setText(await file.text());
  }

  return (
    <>
      <PageHeader title="Meeting Assistant" text="Turn notes into summaries, actions and follow-ups." />
      <Card className="space-y-3">
        <textarea className="field min-h-48" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a transcript or notes (at least 20 characters)" />
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-400">
          <input type="file" accept=".txt,.md" aria-label="Upload transcript" onChange={(e) => readFile(e.target.files?.[0])} />
          <span className={text.length > 15000 ? "text-red-400" : ""}>{text.length} / 15000</span>
          <Button disabled={!valid || busy} onClick={summarize}><Sparkles size={16} />{busy ? "Analysing…" : "Summarise"}</Button>
        </div>
      </Card>
      {busy && <Card className="mt-4 h-48 animate-pulse" />}
      {result && !busy && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <h2 className="mb-2 font-medium">Summary</h2>
            <p className="text-sm text-zinc-300">{result.summary}</p>
            <h2 className="mb-2 mt-4 font-medium">Key decisions</h2>
            <ul className="space-y-1 text-sm text-zinc-300">
              {result.key_decisions.length ? result.key_decisions.map((d) => <li key={d}>• {d}</li>) : <li>None recorded.</li>}
            </ul>
          </Card>
          <Card>
            <h2 className="mb-2 font-medium">Action items</h2>
            {result.action_items.length === 0 && <p className="text-sm text-zinc-400">None found.</p>}
            {result.action_items.map((a, i) => (
              <div key={i} className="border-b border-white/10 py-2 text-sm last:border-0">
                <p>{a.task}</p>
                <p className="text-zinc-500">{a.owner ?? "Unassigned"} · {a.due_date ?? "No date"}</p>
              </div>
            ))}
          </Card>
          <Card><EmailResult {...result.follow_up_email} /></Card>
          <Card className="space-y-2 text-sm">
            <h2 className="text-base font-medium">Proposed CRM update</h2>
            <p>Stage: <span className="capitalize text-indigo-300">{result.crm_update.stage ?? "No change"}</span></p>
            <p>Next step: {result.crm_update.next_step}</p>
            <p>Follow-up: {result.crm_update.follow_up_date ?? "Not stated"}</p>
            <p className="text-zinc-400">{result.crm_update.notes}</p>
            <ApplyUpdate meeting={result} />
          </Card>
        </motion.div>
      )}
    </>
  );
}
