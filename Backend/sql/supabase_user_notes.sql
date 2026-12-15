-- NEXUS: user_notes table used by src/services/api.js (getUserNotes / addNote / deleteNote).
-- Safe to run more than once. Run it in Supabase -> SQL Editor only if the table is missing.

create table if not exists public.user_notes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title      text not null,
  content    text not null,
  category   text not null default 'General',
  created_at timestamptz not null default now()
);

alter table public.user_notes add column if not exists user_id uuid default auth.uid();
alter table public.user_notes add column if not exists category text not null default 'General';
alter table public.user_notes add column if not exists created_at timestamptz not null default now();

alter table public.user_notes enable row level security;
revoke all on public.user_notes from anon, authenticated;
grant select, insert, delete on public.user_notes to authenticated;

drop policy if exists "user_notes_select_own" on public.user_notes;
drop policy if exists "user_notes_insert_own" on public.user_notes;
drop policy if exists "user_notes_delete_own" on public.user_notes;

create policy "user_notes_select_own" on public.user_notes for select using (auth.uid() = user_id);
create policy "user_notes_insert_own" on public.user_notes for insert with check (auth.uid() = user_id);
create policy "user_notes_delete_own" on public.user_notes for delete using (auth.uid() = user_id);

notify pgrst, 'reload schema';
