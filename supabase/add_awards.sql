-- Run ONCE in the Supabase SQL Editor before deploying the awards page. Safe to run twice.
create table if not exists awards_submissions (
  id         bigint generated always as identity primary key,
  year       int  not null,
  email      text not null,
  answers    jsonb not null,
  created_at timestamptz not null default now()
);
-- One submission per email per year, ignoring upper/lower case.
create unique index if not exists awards_one_per_email on awards_submissions (year, lower(email));
alter table awards_submissions enable row level security;   -- no policies: only the server (service role) can read or write
