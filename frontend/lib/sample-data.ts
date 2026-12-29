import { api } from "./api";

interface Created {
  id: string;
}

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

const samples = [
  { company: "Northwind Labs", industry: "Software", contact: "Sara Khan", title: "Analytics rollout", value: 12000, stage: "proposal", days: 3 },
  { company: "Blue Harbor", industry: "Logistics", contact: "Omar Ali", title: "Automation pilot", value: 6500, stage: "qualified", days: -2 },
  { company: "Greenfield Co", industry: "Retail", contact: "Lina Shah", title: "Marketing retainer", value: 3000, stage: "lead", days: 7 },
];

export async function loadSampleData(): Promise<void> {
  for (const s of samples) {
    const company = (await api.post<Created>("/crm/company", { name: s.company, industry: s.industry })).data;
    const contact = (await api.post<Created>("/crm/contact", { name: s.contact, company_id: company.id })).data;
    const deal = (await api.post<Created>("/crm/deal", {
      title: s.title, value: s.value, stage: s.stage, follow_up_date: inDays(s.days),
      company_id: company.id, contact_id: contact.id,
    })).data;
    await api.post("/crm/activity", { deal_id: deal.id, type: "call", summary: `Intro call with ${s.contact}.` });
  }
}
