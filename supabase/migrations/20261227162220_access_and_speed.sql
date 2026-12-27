-- Tighter access, a full clean-up when an account is deleted, and faster lookups.
begin;
set local lock_timeout='5s'; -- gives up instead of making people wait

-- 1. No signed-out visitor can touch a table or call a function.
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.create_expense_with_deduction(
  numeric, text, text, text, text, date, boolean, text, numeric, numeric, uuid) to authenticated;
-- A phone that sends bank alerts does it as the signed-in person, through this one.
do $$ declare f record; begin
  for f in select oid::regprocedure n from pg_proc where pronamespace='public'::regnamespace
    and proname in ('ingest_raw_event_windowed','normalize_text','normalize_for_dedup','normalize_for_parsing') loop
    execute format('grant execute on function %s to authenticated', f.n); end loop; end $$;
grant execute on function public.expense_in_account_currency(numeric, text, numeric, text, numeric) to authenticated;

-- Stated here, so it works whatever a project's defaults are.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.investments, public.investment_transactions, public.bank_accounts,
  public.bank_transactions, public.expenses, public.income_entries, public.liabilities to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.stocks_metadata to authenticated;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role; -- the bank-alert function keeps working as today

-- Anything added later starts closed, and is opened by name.
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges revoke execute on functions from public;

-- The company lookup is written only by the server.
revoke insert, update, delete, truncate on public.stocks_metadata from authenticated;

-- 2. These three tables kept a deleted person's rows. Now they go with the account.
alter table public.bank_transactions add constraint bank_transactions_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade not valid;
alter table public.investment_transactions add constraint investment_transactions_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade not valid;
alter table public.income_entries add constraint income_entries_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete cascade not valid;

-- 'not valid' = old rows without a person don't stop this and aren't deleted. Where there are none, the rule is confirmed for all rows.
do $$ declare t text; n bigint; begin
  foreach t in array array['bank_transactions','investment_transactions','income_entries'] loop
    execute format('select count(*) from public.%I x where not exists (select 1 from auth.users u where u.id=x.user_id)', t) into n;
    if n=0 then execute format('alter table public.%I validate constraint %I', t, t||'_user_id_fkey'); end if;
  end loop; end $$;

-- 3. Every page filters by person, and no table had an index for that.
create index if not exists bank_accounts_user_idx on public.bank_accounts (user_id);
create index if not exists bank_transactions_user_date_idx on public.bank_transactions (user_id, transaction_date);
create index if not exists bank_transactions_account_idx on public.bank_transactions (bank_account_id);
create index if not exists bank_transactions_expense_idx on public.bank_transactions (linked_expense_id);
create index if not exists expenses_user_date_idx on public.expenses (user_id, date desc);
create index if not exists income_entries_user_date_idx on public.income_entries (user_id, date_received desc);
create index if not exists investments_user_idx on public.investments (user_id);
create index if not exists investment_transactions_user_date_idx on public.investment_transactions (user_id, transaction_date);
create index if not exists investment_transactions_investment_idx on public.investment_transactions (investment_id);
create index if not exists liabilities_user_idx on public.liabilities (user_id);

commit;
