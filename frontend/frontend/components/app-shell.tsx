"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Building2, Handshake, History, LayoutDashboard, LogOut, Mail, Menu, Mic, Settings, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/email", label: "Email", icon: Mail },
  { href: "/meeting", label: "Meetings", icon: Mic },
  { href: "/crm", label: "CRM", icon: Building2 },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/deals", label: "Deals", icon: Handshake },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const { data } = supabase().auth.onAuthStateChange((_event, session) => {
      if (session) setReady(true);
      else router.replace("/login");
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  if (!ready) return <p className="p-8 text-sm text-zinc-400">Loading…</p>;

  const nav = (
    <nav className="flex h-full flex-col gap-1 p-3">
      <p className="px-3 py-3 font-semibold">Sales Copilot</p>
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${pathname === href ? "bg-indigo-500/15 text-indigo-300" : "text-zinc-400 hover:bg-zinc-900"}`}
        >
          <Icon size={18} /> {label}
        </Link>
      ))}
      <button onClick={() => supabase().auth.signOut()} className="mt-auto flex items-center gap-3 px-3 py-2 text-sm text-zinc-400">
        <LogOut size={18} /> Sign out
      </button>
    </nav>
  );

  return (
    <div className="min-h-dvh md:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-zinc-800 md:block">{nav}</aside>
      <header className="flex items-center gap-3 border-b border-zinc-800 p-4 md:hidden">
        <button aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button>
        <span className="font-semibold">Sales Copilot</span>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-20 bg-black/60 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.aside className="h-full w-60 bg-zinc-950" initial={{ x: -240 }} animate={{ x: 0 }} exit={{ x: -240 }} onClick={(e) => e.stopPropagation()}>
              {nav}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <main className="mx-auto max-w-6xl p-4 md:p-8">{children}</main>
    </div>
  );
}
