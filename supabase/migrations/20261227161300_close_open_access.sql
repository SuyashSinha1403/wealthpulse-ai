-- Rights only, no rows change.
begin;
set local lock_timeout='5s';
-- 1. Bank alerts: each person sees only their own.
alter table public.transactions enable row level security;
drop policy if exists "Users manage their own data" on public.transactions;
create policy "Users manage their own data" on public.transactions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.transactions from anon;
-- 2. The first "add expense" function took a person's id as an input. Nothing calls it any more.
do $$ begin
  if to_regprocedure('public.create_expense_with_deduction(uuid,numeric,text,text,text,text,date,boolean,text,numeric,numeric,uuid)') is not null then
    revoke execute on function public.create_expense_with_deduction(uuid,numeric,text,text,text,text,date,boolean,text,numeric,numeric,uuid) from public, anon, authenticated;
  end if;
end $$;
-- 3. The bank-alert job is started by the database's own schedule.
revoke execute on function public.process_raw_events_batch(integer) from public, anon, authenticated;
commit;
