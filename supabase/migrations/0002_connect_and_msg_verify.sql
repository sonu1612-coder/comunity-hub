-- 0002_connect_and_msg_verify.sql
-- Adds personalized AI bot verification fields on community_messages,
-- per-user personalized bot configuration, and minor-safe peer connections.

-- ---------- extend community_messages for AI verification green ticks ----------
alter table public.community_messages
  alter column author_id drop not null,
  add column if not exists is_bot boolean not null default false,
  add column if not exists bot_name text,
  add column if not exists ai_verified boolean not null default false,
  add column if not exists ai_reason text,
  add column if not exists ai_confidence real;

alter table public.community_messages
  drop constraint if exists community_messages_author_or_bot;

alter table public.community_messages
  add constraint community_messages_author_or_bot
  check (is_bot or author_id is not null);

-- Prevent authenticated clients from self-marking messages as verified or bot
drop policy if exists msg_insert on public.community_messages;
create policy msg_insert on public.community_messages for insert to authenticated
  with check (
    author_id = auth.uid()
    and is_bot = false
    and ai_verified = false
    and moderation_status = 'pending'
    and exists (
      select 1 from public.community_members m
      where m.community_id = community_messages.community_id
        and m.user_id = auth.uid()
    )
  );

-- ---------- personalized AI bot configuration ----------
create table if not exists public.bot_configs (
  user_id     uuid primary key references public.profiles(id) on delete cascade,
  bot_name    text not null default 'Sangam GuardBot',
  strictness  text not null default 'balanced' check (strictness in ('relaxed', 'balanced', 'strict')),
  auto_verify boolean not null default true,
  directives  jsonb not null default '{"citeNcert":true,"flagLeaks":true,"blockPii":true,"formatLatex":false}'::jsonb,
  updated_at  timestamptz not null default now()
);

revoke all on public.bot_configs from anon, authenticated;
grant select, insert, update on public.bot_configs to authenticated;

alter table public.bot_configs enable row level security;

create policy bot_cfg_rw on public.bot_configs for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------- peer connections (study & career only, no private DMs) ----------
create table if not exists public.connections (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending', 'connected', 'saved', 'skipped')),
  icebreaker   text,
  community_id uuid references public.communities(id) on delete set null,
  created_at   timestamptz not null default now(),
  unique (requester_id, recipient_id),
  check (requester_id <> recipient_id)
);

revoke all on public.connections from anon, authenticated;
grant select, insert, update on public.connections to authenticated;

alter table public.connections enable row level security;

create policy conn_read on public.connections for select to authenticated
  using (requester_id = auth.uid() or recipient_id = auth.uid() or public.is_staff());

-- Child safety: adults and minors cannot establish direct peer connections across minor boundaries
create policy conn_insert on public.connections for insert to authenticated
  with check (
    requester_id = auth.uid()
    and public.my_trust() >= 1
    and exists (
      select 1 from public.profiles r, public.profiles t
      where r.id = auth.uid()
        and t.id = recipient_id
        and r.is_minor = t.is_minor
    )
  );

create policy conn_update on public.connections for update to authenticated
  using (requester_id = auth.uid() or recipient_id = auth.uid())
  with check (requester_id = auth.uid() or recipient_id = auth.uid());

-- Enable Realtime on community_messages if publication exists
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.community_messages;
  end if;
exception when duplicate_object then
  null;
end $$;
