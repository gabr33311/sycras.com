-- 1. The free trial counts from created_at: owners must not be able to reset it.
create or replace function public.guard_server_columns()
returns trigger
language plpgsql
set search_path to ''
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.stripe_account_id := null;
      new.stripe_charges_enabled := false;
      new.is_demo := false;
      new.created_at := now();
    elsif new.stripe_account_id is distinct from old.stripe_account_id
       or new.stripe_charges_enabled is distinct from old.stripe_charges_enabled
       or new.is_demo is distinct from old.is_demo
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'these fields are set by the server';
    end if;
  end if;
  return new;
end;
$$;

-- 2. One open transfer request per business, even when the button is tapped twice at once.
create unique index if not exists referral_payouts_one_open
  on public.referral_payouts (business_id) where status = 'requested';

-- 3. The old waitlist table (replaced by waitlist in 20261123090000), only if nothing is in it.
do $$
begin
  if to_regclass('public.waitlist_entries') is not null
     and not exists (select 1 from public.waitlist_entries) then
    drop table public.waitlist_entries;
  end if;
end $$;
