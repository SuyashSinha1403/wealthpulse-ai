-- The site saves a holding's latest price and when it was read.
begin;
set local lock_timeout='5s';
alter table public.investments
  add column if not exists current_price numeric,
  add column if not exists last_price_update timestamptz;
commit;
