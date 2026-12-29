"use client";

import { Mail, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { EmailResult } from "@/components/email-result";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import type { Email } from "@/types";

type Mode = "cold" | "follow_up" | "rewrite" | "grammar" | "subject";

interface Form {
  mode: Mode;
  tone: string;
  recipient_name: string;
  recipient_company: string;
  recipient_role: string;
  sender_name: string;
  text: string;
}

export default function EmailPage() {
  const [result, setResult] = useState<Email | null>(null);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<Form>({
    defaultValues: { mode: "cold", tone: "professional" },
  });
  useEffect(() => {
    supabase().auth.getSession().then(({ data }) => {
      const meta = data.session?.user.user_metadata;
      if (meta?.sender_name) setValue("sender_name", meta.sender_name);
      if (meta?.tone) setValue("tone", meta.tone);
    });
  }, [setValue]);
  const mode = watch("mode");
  const isNew = mode === "cold" || mode === "follow_up";

  const submit = handleSubmit(async ({ mode, text, tone, ...person }) => {
    try {
      const res = isNew
        ? await api.post<Email>("/generate-email", { mode, tone, context: text, ...person })
        : await api.post<Email>("/rewrite-email", { action: mode, tone, text });
      setResult(res.data);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  return (
    <>
      <PageHeader title="Email Assistant" text="Draft, rewrite and polish sales emails." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <select className="field" aria-label="Task" {...register("mode")}>
                <option value="cold">Cold outreach</option>
                <option value="follow_up">Follow-up</option>
                <option value="rewrite">Rewrite tone</option>
                <option value="grammar">Fix grammar</option>
                <option value="subject">Subject lines</option>
              </select>
              <select className="field" aria-label="Tone" {...register("tone")}>
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="casual">Casual</option>
              </select>
              {isNew && (
                <>
                  <input className="field" placeholder="Recipient name *" {...register("recipient_name", { validate: (v) => !isNew || !!v?.trim() || "Enter the recipient name." })} />
                  <input className="field" placeholder="Company" {...register("recipient_company")} />
                  <input className="field" placeholder="Role" {...register("recipient_role")} />
                  <input className="field" placeholder="Your name" {...register("sender_name")} />
                </>
              )}
            </div>
            <textarea className="field min-h-40" maxLength={isNew ? 3000 : 6000} placeholder={isNew ? "What are you offering, and what should they do next?" : "Paste your email"} {...register("text", { validate: (v) => v?.trim().length >= 5 || "Write at least 5 characters." })} />
            <p className="text-sm text-red-400">{errors.recipient_name?.message ?? errors.text?.message}</p>
            <Button className="w-full" disabled={isSubmitting}><Sparkles size={16} />{isSubmitting ? "Writing…" : "Generate"}</Button>
          </form>
        </Card>
        <Card className="min-h-64">
          {isSubmitting ? (
            <div className="h-48 animate-pulse rounded-lg bg-white/5" />
          ) : result ? (
            <div className="space-y-5">
              <EmailResult subject={result.subject} body={result.body} />
              <ul className="space-y-1 border-t border-white/10 pt-3 text-sm text-zinc-400">
                {result.subject_alternatives.map((s) => <li key={s}>• {s}</li>)}
              </ul>
            </div>
          ) : (
            <div className="grid h-full place-items-center text-center text-sm text-zinc-500">
              <div><Mail className="mx-auto mb-2" />Your draft will appear here.</div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
