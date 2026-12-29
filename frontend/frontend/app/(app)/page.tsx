"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api";
import type { Dashboard } from "@/types";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get<Dashboard>("/crm/dashboard").then((res) => setData(res.data)).catch((error) => {
      setFailed(true);
      toast.error(errorMessage(error));
    });
  }, []);

  const stats = data && [
    ["Contacts", data.contacts],
    ["Companies", data.companies],
    ["Open deals", data.open_deals],
    ["Pipeline value", money.format(data.open_value)],
    ["Won value", money.format(data.won_value)],
    ["Overdue follow-ups", data.overdue],
  ];

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      {failed && <p className="text-sm text-red-400">Could not load data. Check that the backend is running, then refresh.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats
          ? stats.map(([label, value], i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card>
                  <p className="text-sm text-zinc-400">{label}</p>
                  <p className="mt-2 text-3xl font-semibold">{value}</p>
                </Card>
              </motion.div>
            ))
          : !failed && Array.from({ length: 6 }, (_, i) => <Card key={i} className="h-28 animate-pulse" />)}
      </div>
    </>
  );
}
