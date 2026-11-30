-- 0001_init.sql — core schema for the verified community hub
-- Run in the Supabase SQL editor or via `supabase db push`.
-- Server-side AI/moderation code uses the service role key, which bypasses RLS.

create extension if not exists vector;

-- ---------- enums ----------
create type user_type           as enum ('school_student', 'college_student', 'professional');
create type staff_role          as enum ('none', 'moderator', 'admin');
create type verification_status as enum ('none', 'pending', 'verified', 'rejected');
create type moderation_status   as enum ('pending', 'approved', 'rejected');
create type verification_method as enum ('institution_email', 'work_email', 'id_document', 'linkedin');
create type audience_type       as enum ('school', 'college', 'professional', 'all');

-- ---------- profiles ----------
create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  username         text unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name     text,
  user_type        user_type,
  staff_role       staff_role not null default 'none',
  grade            smallint check (grade between 9 and 12),
  institution      text,
  stream           text,          -- PCM / PCB / other
  target_exam      text,          -- JEE / NEET / boards / other
  profession       text,
  is_minor         boolean not null default true,
  parental_consent boolean not null default false,
  verification     verification_status not null default 'none',
  trust_level      smallint not null default 0 check (trust_level between 0 and 3),
  created_at       timestamptz not null default now()
);

-- ---------- helper functions ----------
create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and staff_role in ('moderator', 'admin'));
$$;

create function public.my_trust() returns smallint
language sql stable security definer set search_path = '' as $$
  select coalesce((select trust_level from public.profiles where id = auth.uid()), 0)::smallint;
$$;

create function public.my_profile() returns setof public.profiles
language sql stable security definer set search_path = '' as $$
  select * from public.profiles where id = auth.uid();
$$;

-- create a profile row when a user signs up
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare t text := new.raw_user_meta_data ->> 'user_type';
begin
  insert into public.profiles (id, user_type)
  values (new.id,
          case when t in ('school_student', 'college_student', 'professional')
               then t::public.user_type else null end);
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- verification ----------
create table public.verification_requests (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  method        verification_method not null,
  evidence_path text,                 -- private storage path, deleted after review window
  status        verification_status not null default 'pending',
  ai_notes      jsonb,
  reviewer_id   uuid references public.profiles(id),
  review_reason text,
  created_at    timestamptz not null default now(),
  reviewed_at   timestamptz
);

create table public.institution_domains (
  domain text primary key,            -- e.g. 'iitb.ac.in'
  name   text not null
);

-- ---------- Q&A ----------
create table public.questions (
  id                uuid primary key default gen_random_uuid(),
  author_id         uuid not null references public.profiles(id) on delete cascade,
  title             text not null check (char_length(title) between 10 and 200),
  body              text not null check (char_length(body) between 10 and 8000),
  image_path        text,
  subject           text check (subject in ('physics', 'chemistry', 'maths', 'biology', 'other')),
  exam              text check (exam in ('JEE', 'NEET', 'boards', 'other')),
  grade             smallint check (grade between 9 and 12),
  chapter           text,
  ask_professional  boolean not null default false,
  status            text not null default 'open' check (status in ('open', 'answered', 'closed')),
  moderation_status moderation_status not null default 'pending',
  embedding         vector(768),      -- set the embedding output size to 768 in code
  created_at        timestamptz not null default now()
);
create index on public.questions (moderation_status, created_at desc);
create index on public.questions using hnsw (embedding vector_cosine_ops);

create table public.answers (
  id                uuid primary key default gen_random_uuid(),
  question_id       uuid not null references public.questions(id) on delete cascade,
  author_id         uuid references public.profiles(id) on delete set null,  -- null for AI
  is_ai             boolean not null default false,
  body              text not null check (char_length(body) between 1 and 10000),
  moderation_status moderation_status not null default 'pending',
  ai_check          jsonb,
  accepted          boolean not null default false,
  created_at        timestamptz not null default now(),
  check (is_ai or author_id is not null)
);
create index on public.answers (question_id, created_at);

create table public.votes (
  user_id   uuid not null references public.profiles(id) on delete cascade,
  answer_id uuid not null references public.answers(id) on delete cascade,
  value     smallint not null check (value in (-1, 1)),
  primary key (user_id, answer_id)
);

-- ---------- communities, chat, events ----------
create table public.communities (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null check (slug ~ '^[a-z0-9-]{3,40}$'),
  name        text not null,
  description text,
  category    text,                   -- jee-pcm, neet-pcb, engineering, it, mechanical, medical, career
  audience    audience_type not null default 'all',
  created_by  uuid not null references public.profiles(id),
  created_at  timestamptz not null default now()
);

create table public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  role         text not null default 'member' check (role in ('member', 'moderator', 'owner')),
  joined_at    timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table public.community_messages (
  id                uuid primary key default gen_random_uuid(),
  community_id      uuid not null references public.communities(id) on delete cascade,
  author_id         uuid not null references public.profiles(id) on delete cascade,
  body              text not null check (char_length(body) between 1 and 2000),
  moderation_status moderation_status not null default 'pending',
  created_at        timestamptz not null default now()
);
create index on public.community_messages (community_id, created_at desc);

create table public.events (
  id           uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities(id) on delete cascade,
  created_by   uuid not null references public.profiles(id),
  title        text not null,
  description  text,
  mode         text not null check (mode in ('online', 'offline')),
  location     text,
  link         text,
  starts_at    timestamptz not null,
  ends_at      timestamptz,
  capacity     integer,
  open_to_minors boolean not null default false,
  status       moderation_status not null default 'pending',
  created_at   timestamptz not null default now()
);

create table public.event_rsvps (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id  uuid not null references public.profiles(id) on delete cascade,
  primary key (event_id, user_id)
);

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('question', 'answer', 'message', 'profile', 'event')),
  target_id   uuid not null,
  reason      text not null,
  status      text not null default 'open' check (status in ('open', 'actioned', 'dismissed')),
  created_at  timestamptz not null default now()
);

-- ---------- grants (explicit, so nothing depends on project defaults) ----------
revoke all on all tables in schema public from anon, authenticated;

grant select (id, username, display_name, user_type, stream, target_exam, profession,
              verification, trust_level, created_at) on public.profiles to anon, authenticated;
grant update (username, display_name, grade, institution, stream, target_exam, profession)
  on public.profiles to authenticated;

grant select, insert on public.verification_requests to authenticated;
grant select on public.institution_domains to authenticated;
grant select on public.questions, public.answers to anon, authenticated;
grant insert on public.questions, public.answers to authenticated;
grant select, insert, update, delete on public.votes to authenticated;
grant select on public.communities to anon, authenticated;
grant insert on public.communities to authenticated;
grant select, insert, delete on public.community_members to authenticated;
grant select, insert on public.community_messages to authenticated;
grant select on public.events to anon, authenticated;
grant insert on public.events to authenticated;
grant select, insert, delete on public.event_rsvps to authenticated;
grant select, insert on public.reports to authenticated;

grant execute on function public.my_profile() to authenticated;

-- ---------- row level security ----------
alter table public.profiles              enable row level security;
alter table public.verification_requests enable row level security;
alter table public.institution_domains   enable row level security;
alter table public.questions             enable row level security;
alter table public.answers               enable row level security;
alter table public.votes                 enable row level security;
alter table public.communities           enable row level security;
alter table public.community_members     enable row level security;
alter table public.community_messages    enable row level security;
alter table public.events                enable row level security;
alter table public.event_rsvps           enable row level security;
alter table public.reports               enable row level security;

-- profiles: public columns readable (column grants limit which), own row updatable
create policy profiles_read   on public.profiles for select to anon, authenticated using (true);
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- verification: users see and create their own; moderators handled by service role
create policy vr_read_own on public.verification_requests for select to authenticated
  using (user_id = auth.uid() or public.is_staff());
create policy vr_insert   on public.verification_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
create policy domains_read on public.institution_domains for select to authenticated using (true);

-- questions
create policy q_read_public on public.questions for select to anon, authenticated
  using (moderation_status = 'approved');
create policy q_read_own    on public.questions for select to authenticated
  using (author_id = auth.uid() or public.is_staff());
create policy q_insert      on public.questions for insert to authenticated
  with check (author_id = auth.uid() and moderation_status = 'pending' and public.my_trust() >= 1);

-- answers: only verified users (trust >= 2) can post human answers; AI answers come from the server
create policy a_read_public on public.answers for select to anon, authenticated
  using (moderation_status = 'approved');
create policy a_read_own    on public.answers for select to authenticated
  using (author_id = auth.uid() or public.is_staff());
create policy a_insert      on public.answers for insert to authenticated
  with check (author_id = auth.uid() and is_ai = false and accepted = false
              and moderation_status = 'pending' and public.my_trust() >= 2);

-- votes
create policy votes_rw on public.votes for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.my_trust() >= 1);

-- communities
create policy comm_read   on public.communities for select to anon, authenticated using (true);
create policy comm_insert on public.communities for insert to authenticated
  with check (created_by = auth.uid() and public.my_trust() >= 2);

create policy cm_read   on public.community_members for select to authenticated
  using (user_id = auth.uid() or public.is_staff());
create policy cm_join   on public.community_members for insert to authenticated
  with check (
    user_id = auth.uid() and role = 'member' and public.my_trust() >= 1
    and not exists (
      select 1 from public.communities c, public.profiles p
      where c.id = community_id and p.id = auth.uid()
        and p.is_minor and c.audience = 'professional')
  );
create policy cm_leave  on public.community_members for delete to authenticated
  using (user_id = auth.uid());

-- messages: members only, approved visible to members, authors see their own pending
create policy msg_read on public.community_messages for select to authenticated
  using (
    exists (select 1 from public.community_members m
            where m.community_id = community_messages.community_id and m.user_id = auth.uid())
    and (moderation_status = 'approved' or author_id = auth.uid() or public.is_staff())
  );
create policy msg_insert on public.community_messages for insert to authenticated
  with check (
    author_id = auth.uid() and moderation_status = 'pending'
    and exists (select 1 from public.community_members m
                where m.community_id = community_messages.community_id and m.user_id = auth.uid())
  );

-- events
create policy ev_read   on public.events for select to anon, authenticated
  using (status = 'approved');
create policy ev_insert on public.events for insert to authenticated
  with check (created_by = auth.uid() and status = 'pending' and public.my_trust() >= 2);

create policy rsvp_rw   on public.event_rsvps for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- reports
create policy rep_insert on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open');
create policy rep_read   on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_staff());
