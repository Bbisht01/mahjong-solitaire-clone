-- Run this once in the Supabase SQL editor to switch on saving progress to an account.
create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 100000),
  updated_at timestamptz not null default now()
);

-- Players can only see and change their own row.
alter table public.progress enable row level security;
create policy "Own progress" on public.progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.progress to authenticated;

-- Lets a signed-in player delete their own account. Their progress goes with it.
create function public.delete_my_account() returns void
  language sql security definer set search_path = ''
  as $$ delete from auth.users where id = (select auth.uid()); $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
