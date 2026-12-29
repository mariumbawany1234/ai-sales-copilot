create table companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null, website text, industry text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create table contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company_id uuid, name text not null, email text, role text, phone text, notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (company_id, user_id) references companies (id, user_id) on delete set null (company_id)
);
create table deals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  company_id uuid, contact_id uuid, title text not null,
  value numeric(12,2) not null default 0 check (value >= 0),
  stage text not null default 'lead' check (stage in ('lead','qualified','proposal','negotiation','won','lost')),
  next_step text, follow_up_date date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (company_id, user_id) references companies (id, user_id) on delete set null (company_id),
  foreign key (contact_id, user_id) references contacts (id, user_id) on delete set null (contact_id)
);
create table activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  contact_id uuid, deal_id uuid,
  type text not null check (type in ('email','call','meeting','note')),
  summary text not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (contact_id, user_id) references contacts (id, user_id) on delete cascade,
  foreign key (deal_id, user_id) references deals (id, user_id) on delete cascade
);
create table ai_draft_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null, input jsonb not null, output jsonb not null,
  created_at timestamptz not null default now()
);
create index on ai_draft_history (user_id, created_at desc);

create function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['companies','contacts','deals','activities'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own_rows on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create index on %I (user_id, created_at desc)', t);
    execute format('create trigger touch before update on %I for each row execute function touch_updated_at()', t);
  end loop;
end $$;

-- History is append-only, so users cannot delete rows to reset the daily AI limit.
alter table ai_draft_history enable row level security;
create policy read_own on ai_draft_history for select to authenticated using (user_id = auth.uid());
create policy add_own on ai_draft_history for insert to authenticated with check (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('transcripts', 'transcripts', false, 2097152, array['text/plain','text/markdown']);
create policy own_transcripts on storage.objects for all to authenticated
using (bucket_id = 'transcripts' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'transcripts' and (storage.foldername(name))[1] = auth.uid()::text);
