export interface Dashboard {
  contacts: number;
  companies: number;
  open_deals: number;
  open_value: number;
  won_value: number;
  overdue: number;
  pipeline: Record<string, { count: number; value: number }>;
}

export interface Email {
  subject: string;
  subject_alternatives: string[];
  body: string;
}

export interface Meeting {
  summary: string;
  key_decisions: string[];
  action_items: { task: string; owner: string | null; due_date: string | null }[];
  follow_up_email: { subject: string; body: string };
  crm_update: { stage: string | null; next_step: string; follow_up_date: string | null; notes: string };
}
