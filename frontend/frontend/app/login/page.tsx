"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/api";
import { supabase } from "@/lib/supabase";

interface Credentials {
  email: string;
  password: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setSignUp] = useState(false);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<Credentials>();

  async function run(action: () => Promise<{ data: { session: unknown }; error: Error | null }>) {
    setBusy(true);
    try {
      const { data, error } = await action();
      if (error) throw error;
      if (data.session) router.replace("/");
      else toast.success("Check your email to confirm your account.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const submit = handleSubmit((values) =>
    run(() => (isSignUp ? supabase().auth.signUp(values) : supabase().auth.signInWithPassword(values))),
  );

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <Card className="space-y-5 p-6">
          <div>
            <Sparkles className="mb-3 text-indigo-400" />
            <h1 className="text-xl font-semibold">AI Sales Copilot</h1>
            <p className="text-sm text-zinc-400">{isSignUp ? "Create your account" : "Sign in to continue"}</p>
          </div>
          <form onSubmit={submit} className="space-y-3" noValidate>
            <Input type="email" placeholder="Email" aria-label="Email" {...register("email", { required: "Enter your email." })} />
            <Input
              type="password"
              placeholder="Password"
              aria-label="Password"
              {...register("password", { required: "Enter your password.", minLength: { value: 6, message: "Use at least 6 characters." } })}
            />
            <p className="text-sm text-red-400">{errors.email?.message ?? errors.password?.message}</p>
            <Button className="w-full" disabled={busy}>{busy ? "Please wait…" : isSignUp ? "Sign up" : "Sign in"}</Button>
          </form>
          <Button variant="outline" className="w-full" disabled={busy} onClick={() => run(() => supabase().auth.signInAnonymously())}>
            Try demo as guest
          </Button>
          <button className="w-full text-sm text-zinc-400 hover:text-zinc-200" onClick={() => setSignUp(!isSignUp)}>
            {isSignUp ? "Have an account? Sign in" : "New here? Create an account"}
          </button>
        </Card>
      </motion.div>
    </main>
  );
}
