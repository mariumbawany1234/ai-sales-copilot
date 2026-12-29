export const stages = ["lead", "qualified", "proposal", "negotiation", "won", "lost"];

export interface Row {
  id: string;
  [key: string]: string | number | null;
}

export interface Field {
  key: string;
  label: string;
  type?: "text" | "email" | "number" | "date" | "textarea";
  required?: boolean;
  options?: string[];
  source?: "companies" | "contacts" | "deals"; // dropdown filled from the API
  column?: boolean;
}

export const contactFields: Field[] = [
  { key: "name", label: "Name", required: true, column: true },
  { key: "email", label: "Email", type: "email", column: true },
  { key: "role", label: "Role", column: true },
  { key: "company_id", label: "Company", source: "companies", column: true },
  { key: "phone", label: "Phone" },
  { key: "notes", label: "Notes", type: "textarea" },
];

export const dealFields: Field[] = [
  { key: "title", label: "Title", required: true, column: true },
  { key: "value", label: "Value (USD)", type: "number", column: true },
  { key: "stage", label: "Stage", options: stages, required: true, column: true },
  { key: "company_id", label: "Company", source: "companies" },
  { key: "contact_id", label: "Contact", source: "contacts", column: true },
  { key: "follow_up_date", label: "Follow-up", type: "date", column: true },
  { key: "next_step", label: "Next step", type: "textarea" },
];

export const companyFields: Field[] = [
  { key: "name", label: "Name", required: true, column: true },
  { key: "industry", label: "Industry", column: true },
  { key: "website", label: "Website", column: true },
];

export const activityFields: Field[] = [
  { key: "type", label: "Type", options: ["email", "call", "meeting", "note"], required: true, column: true },
  { key: "deal_id", label: "Deal", source: "deals", column: true },
  { key: "summary", label: "Summary", type: "textarea", required: true, column: true },
];
