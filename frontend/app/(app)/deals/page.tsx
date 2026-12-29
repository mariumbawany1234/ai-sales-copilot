"use client";

import { CrudManager } from "@/components/crud-manager";
import { PageHeader } from "@/components/page-header";
import { SuggestFollowUp } from "@/components/suggest-follow-up";
import { dealFields } from "@/lib/crm";

export default function Page() {
  return (
    <>
      <PageHeader title="Deals" text="Track value, stage and follow-ups." />
      <SuggestFollowUp />
      <CrudManager name="deal" plural="deals" fields={dealFields} />
    </>
  );
}
