"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { errorMessage } from "@/lib/api";
import { loadSampleData } from "@/lib/sample-data";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [tone, setTone] = useState("professional");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase().auth.getSession().then(({ data }) => {
      const meta = data.session?.user.user_metadata;
      setName(meta?.sender_name ?? "");
      setTone(meta?.tone ?? "professional");
    });
  }, []);

  async function run(action: () => Promise<void>, message: string) {
    setBusy(true);
    try {
      await action();
      toast.success(message);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const save = () =>
    run(async () => {
      const { error } = await supabase().auth.updateUser({ data: { sender_name: name.trim(), tone } });
      if (error) throw error;
    }, "Settings saved.");

  return (
    <>
      <PageHeader title="Settings" text="Email defaults and demo data." />
      <div className="max-w-xl space-y-4">
        <Card className="space-y-3">
          <input className="field" maxLength={100} placeholder="Your name (email signature)" value={name} onChange={(e) => setName(e.target.value)} />
          <select className="field" aria-label="Default tone" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
            <option value="casual">Casual</option>
          </select>
          <Button disabled={busy} onClick={save}>Save</Button>
        </Card>
        <Card className="space-y-3">
          <p className="text-sm text-zinc-400">Add 3 example companies, contacts, deals and calls to try the app. Each click adds another set.</p>
          <Button variant="outline" disabled={busy} onClick={() => run(loadSampleData, "Sample data added.")}>
            {busy ? "Working…" : "Load sample data"}
          </Button>
        </Card>
      </div>
    </>
  );
}
