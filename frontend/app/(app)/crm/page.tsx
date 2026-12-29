"use client";

import { useState } from "react";
import { CrudManager } from "@/components/crud-manager";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { activityFields, companyFields } from "@/lib/crm";

export default function CrmPage() {
  const [tab, setTab] = useState<"companies" | "activities">("companies");

  return (
    <>
      <PageHeader title="CRM" text="Companies and activity log." />
      <div className="mb-2 flex gap-2">
        {(["companies", "activities"] as const).map((t) => (
          <Button key={t} className="capitalize" variant={tab === t ? "default" : "outline"} onClick={() => setTab(t)}>{t}</Button>
        ))}
      </div>
      {tab === "companies" ? (
        <CrudManager key="c" name="company" plural="companies" fields={companyFields} />
      ) : (
        <CrudManager key="a" name="activity" plural="activities" fields={activityFields} />
      )}
    </>
  );
}
