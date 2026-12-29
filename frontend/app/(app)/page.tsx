"use client";

import { motion } from "framer-motion";
import { AlarmClock, Building2, DollarSign, Handshake, Trophy, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api";
import type { Dashboard } from "@/types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get<Dashboard>("/crm/dashboard")
      .then((res) => { setData(res.data); setError(""); })
      .catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  const stats = data
    ? ([
        ["Contacts", data.contacts, Users],
        ["Companies", data.companies, Building2],
        ["Open deals", data.open_deals, Handshake],
        ["Pipeline value", money.format(data.open_value), DollarSign],
        ["Won value", money.format(data.won_value), Trophy],
        ["Overdue follow-ups", data.overdue, AlarmClock],
      ] as const)
    : [];
  const max = Math.max(1, ...Object.values(data?.pipeline ?? {}).map((s) => s.count));

  return (
    <>
      <PageHeader title="Dashboard" text="Your pipeline at a glance." />
      {error && (
        <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 border-red-500/30">
          <p className="text-sm text-red-300">{error}</p>
          <Button variant="outline" onClick={load}>Retry</Button>
        </Card>
      )}
      {!data && !error && <Card className="h-40 animate-pulse" />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(([label, value, Icon], i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <div className="flex items-center justify-between text-sm text-zinc-400">{label}<Icon size={18} className="text-indigo-400" /></div>
              <p className="mt-3 text-3xl font-semibold">{value}</p>
            </Card>
          </motion.div>
        ))}
      </div>
      {data && (
        <Card className="mt-4 space-y-3">
          <h2 className="font-medium">Pipeline by stage</h2>
          {Object.entries(data.pipeline).map(([stage, s]) => (
            <div key={stage} className="flex items-center gap-3 text-sm">
              <span className="w-24 capitalize text-zinc-400">{stage}</span>
              <div className="h-2 flex-1 rounded-full bg-white/5">
                <motion.div className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" initial={{ width: 0 }} animate={{ width: `${(s.count / max) * 100}%` }} />
              </div>
              <span className="w-6 text-right">{s.count}</span>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}
