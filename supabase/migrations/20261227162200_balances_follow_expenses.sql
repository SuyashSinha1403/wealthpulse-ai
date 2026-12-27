-- A bank balance follows its expense: when the expense is added, edited or
-- deleted, the balance changes in the same database step, in the account's own currency.
begin;
set local lock_timeout='5s';

-- What an expense comes to in the currency of the bank account that paid it.
create function public.expense_in_account_currency(
  p_amount numeric, p_currency text, p_base_value numeric, p_account_currency text, p_account_fx_rate numeric
) returns numeric
language plpgsql immutable set search_path = '' as $$
begin
  if p_currency = p_account_currency then
    return p_amount;
  end if;
  -- Different currencies: go through the person's main currency.
  if p_account_fx_rate is null or p_account_fx_rate <= 0 or p_base_value is null then
    raise exception 'No exchange rate for this bank account. Open Bank Accounts, save the account again, then retry.';
  end if;
  return round(p_base_value / p_account_fx_rate, 2);
end;
$$;

-- The first version took a person's id as an input, which the site doesn't send. This replaces it.
drop function if exists public.create_expense_with_deduction(uuid, numeric, text, text, text, text, date, boolean, text, numeric, numeric, uuid);

-- Same name and inputs as both sites send, so no page needs a change.
-- It now runs with the caller's own rights, so the access rules apply inside it too.
create or replace function public.create_expense_with_deduction(
  p_amount numeric, p_category text, p_expense_group text, p_payment_method text,
  p_description text, p_date date, p_is_recurring boolean, p_currency text,
  p_fx_rate numeric, p_base_currency_value numeric, p_bank_account_id uuid default null
) returns json
language plpgsql security invoker set search_path = '' as $$
declare
  v_caller uuid := auth.uid();
  v_account public.bank_accounts%rowtype;
  v_debit numeric;
  v_expense_id uuid;
begin
  if v_caller is null then
    return json_build_object('success', false, 'error', 'Not authenticated');
  end if;
  if p_amount is null or p_amount <= 0 then
    return json_build_object('success', false, 'error', 'Amount must be more than 0');
  end if;

  if p_bank_account_id is not null then
    select * into v_account from public.bank_accounts
    where id = p_bank_account_id and user_id = v_caller
    for update;
    if not found then
      return json_build_object('success', false, 'error', 'Bank account not found');
    end if;
    v_debit := public.expense_in_account_currency(
      p_amount, p_currency, p_base_currency_value, v_account.currency, v_account.fx_rate);
    if v_account.balance < v_debit then
      return json_build_object('success', false, 'error', 'Insufficient balance');
    end if;
  end if;

  insert into public.expenses (user_id, amount, category, expense_group, payment_method,
    description, date, is_recurring, currency, fx_rate, base_currency_value)
  values (v_caller, p_amount, p_category, p_expense_group, p_payment_method,
    p_description, p_date, p_is_recurring, p_currency, p_fx_rate, p_base_currency_value)
  returning id into v_expense_id;

  if p_bank_account_id is not null then
    update public.bank_accounts
    set balance = balance - v_debit,
        base_currency_value = (balance - v_debit) * coalesce(fx_rate, 1)
    where id = p_bank_account_id and user_id = v_caller;

    insert into public.bank_transactions (user_id, bank_account_id, linked_expense_id,
      transaction_type, amount, description, transaction_date)
    values (v_caller, p_bank_account_id, v_expense_id, 'DEBIT', v_debit, p_description, p_date);
  end if;

  return json_build_object('success', true, 'expense_id', v_expense_id);
end;
$$;

revoke execute on function public.create_expense_with_deduction(
  numeric, text, text, text, text, date, boolean, text, numeric, numeric, uuid) from public, anon;
grant execute on function public.create_expense_with_deduction(
  numeric, text, text, text, text, date, boolean, text, numeric, numeric, uuid) to authenticated, service_role;
revoke execute on function public.expense_in_account_currency(numeric, text, numeric, text, numeric) from public, anon;
grant execute on function public.expense_in_account_currency(numeric, text, numeric, text, numeric) to authenticated, service_role;

create function public.bank_balance_follows_expense() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  v_tx record;
  v_account public.bank_accounts%rowtype;
  v_new numeric;
begin
  for v_tx in
    select id, bank_account_id, amount from public.bank_transactions
    where linked_expense_id = old.id and user_id = old.user_id and transaction_type = 'DEBIT'
  loop
    select * into v_account from public.bank_accounts
    where id = v_tx.bank_account_id and user_id = old.user_id
    for update;
    continue when not found;

    if tg_op = 'DELETE' then
      v_new := 0;
      delete from public.bank_transactions where id = v_tx.id;
    else
      -- An edit that leaves the money alone keeps the original debit, even if rates have moved.
      if new.amount = old.amount and new.currency = old.currency then
        v_new := v_tx.amount;
      else
        v_new := public.expense_in_account_currency(
          new.amount, new.currency, new.base_currency_value, v_account.currency, v_account.fx_rate);
      end if;
      if v_account.balance + v_tx.amount - v_new < 0 and v_new > v_tx.amount then
        raise exception 'Insufficient balance in the bank account that paid this expense';
      end if;
      update public.bank_transactions
      set amount = v_new, description = new.description, transaction_date = new.date
      where id = v_tx.id;
    end if;

    update public.bank_accounts
    set balance = balance + v_tx.amount - v_new,
        base_currency_value = (balance + v_tx.amount - v_new) * coalesce(fx_rate, 1)
    where id = v_account.id;
  end loop;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger expenses_return_money_on_delete before delete on public.expenses
  for each row execute function public.bank_balance_follows_expense();
create trigger expenses_adjust_money_on_edit after update of amount, currency, base_currency_value, date, description
  on public.expenses for each row execute function public.bank_balance_follows_expense();

commit;
