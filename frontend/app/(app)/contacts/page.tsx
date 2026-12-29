"use client";

import { CrudManager } from "@/components/crud-manager";
import { PageHeader } from "@/components/page-header";
import { contactFields } from "@/lib/crm";

export default function Page() {
  return (
    <>
      <PageHeader title="Contacts" text="The people you sell to." />
      <CrudManager name="contact" plural="contacts" fields={contactFields} />
    </>
  );
}
