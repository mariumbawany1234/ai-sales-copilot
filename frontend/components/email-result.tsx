"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function EmailResult({ subject, body }: { subject: string; body: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      toast.success("Email copied.");
    } catch {
      toast.error("Could not copy. Select the text instead.");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-medium">{subject}</h3>
        <Button variant="outline" onClick={copy}><Copy size={14} /> Copy</Button>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-300">{body}</p>
    </div>
  );
}
