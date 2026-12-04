-- PROOF, NOT PAPER: initial schema.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste this file -> Run.
-- Access model: the app talks to these tables only from server code with the secret key.
-- RLS is on with NO policies, and the anon/authenticated roles have no grants, so public keys can read nothing.

-- ---------------------------------------------------------------- challenges
create table public.challenges (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (char_length(title) between 1 and 120),
  industry          text not null check (char_length(industry) between 1 and 80),
  instructions      text not null check (char_length(instructions) between 1 and 4000),
  expected_output   text not null check (char_length(expected_output) between 1 and 1000),
  rubric_criteria   jsonb not null check (
                      jsonb_typeof(rubric_criteria) = 'array'
                      and jsonb_array_length(rubric_criteria) between 3 and 4
                    ),
  employer_key_hash text not null check (employer_key_hash ~ '^[0-9a-f]{64}$'), -- SHA-256 hex; plain key never stored
  status            text not null default 'draft' check (status in ('draft', 'published')),
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  constraint challenges_published_at_matches_status
    check ((status = 'published') = (published_at is not null))
);

-- Published challenges are locked so the rubric can't change under existing reviews.
create function public.lock_published_challenge() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status = 'published' then
    raise exception 'Published challenges cannot be edited' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger challenges_lock_published
  before update on public.challenges
  for each row execute function public.lock_published_challenge();

-- ---------------------------------------------------------------- submissions
create table public.submissions (
  id              uuid primary key default gen_random_uuid(), -- the app sends its own id so retries can't duplicate
  challenge_id    uuid not null references public.challenges (id) on delete cascade,
  candidate_label text check (candidate_label is null or char_length(candidate_label) between 1 and 80),
  response        text not null check (char_length(response) between 1 and 10000),
  submitted_at    timestamptz not null default now()
);

create index submissions_challenge_id_idx on public.submissions (challenge_id);

-- Defence in depth: answers can only be added to published challenges.
create function public.require_published_challenge() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from public.challenges c where c.id = new.challenge_id and c.status = 'published'
  ) then
    raise exception 'Challenge is not accepting submissions' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger submissions_require_published
  before insert on public.submissions
  for each row execute function public.require_published_challenge();

-- ---------------------------------------------------------------- reviews
create table public.reviews (
  id                uuid primary key default gen_random_uuid(),
  submission_id     uuid not null unique references public.submissions (id) on delete cascade, -- one review per submission
  criterion_results jsonb not null check (jsonb_typeof(criterion_results) = 'object'),
  feedback          text check (feedback is null or char_length(feedback) <= 2000),
  reviewed_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------- access
alter table public.challenges  enable row level security;
alter table public.submissions enable row level security;
alter table public.reviews     enable row level security;

-- Grants are separate from RLS: remove the defaults Supabase gives public roles.
revoke all on table public.challenges, public.submissions, public.reviews from anon, authenticated;
revoke execute on function public.lock_published_challenge(), public.require_published_challenge()
  from public, anon, authenticated;
