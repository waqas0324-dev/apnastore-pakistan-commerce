-- Restrict store administration to the verified owner account.
update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now()),
    updated_at = now()
where lower(email) = 'wasoboy23@gmail.com';

delete from public.user_roles
where role = 'admin'
  and user_id not in (
    select id from auth.users where lower(email) = 'wasoboy23@gmail.com'
  );

insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users owner
where lower(owner.email) = 'wasoboy23@gmail.com'
  and not exists (
    select 1
    from public.user_roles roles
    where roles.user_id = owner.id
      and roles.role = 'admin'
  );

revoke insert, update, delete on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

create or replace function public.claim_store_owner()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  owner_user auth.users%rowtype;
begin
  if auth.uid() is null then
    raise exception 'You must sign in first.' using errcode = '42501';
  end if;

  select * into owner_user
  from auth.users
  where id = auth.uid();

  if lower(coalesce(owner_user.email, '')) <> 'wasoboy23@gmail.com' then
    raise exception 'This account is not allowed to access the admin panel.' using errcode = '42501';
  end if;

  if owner_user.email_confirmed_at is null then
    raise exception 'Confirm the owner email before accessing the admin panel.' using errcode = '42501';
  end if;

  delete from public.user_roles
  where role = 'admin' and user_id <> auth.uid();

  insert into public.user_roles (user_id, role)
  select auth.uid(), 'admin'::public.app_role
  where not exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );

  return true;
end;
$$;

revoke all on function public.claim_store_owner() from public;
grant execute on function public.claim_store_owner() to authenticated;

-- Extend checkout with Pakistani manual payment methods.
alter type public.payment_method add value if not exists 'easypaisa';
alter type public.payment_method add value if not exists 'jazzcash';

alter table public.settings
  add column if not exists easypaisa_enabled boolean not null default false,
  add column if not exists easypaisa_account_name text,
  add column if not exists easypaisa_account_number text,
  add column if not exists jazzcash_enabled boolean not null default false,
  add column if not exists jazzcash_account_name text,
  add column if not exists jazzcash_account_number text,
  add column if not exists bank_name text,
  add column if not exists bank_account_title text,
  add column if not exists bank_account_number text,
  add column if not exists bank_iban text;

alter table public.orders
  add column if not exists payment_reference text,
  add column if not exists payment_sender text,
  add column if not exists payment_status text not null default 'pending';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'orders_payment_status_check'
  ) then
    alter table public.orders
      add constraint orders_payment_status_check
      check (payment_status in ('pending', 'paid', 'failed', 'refunded'));
  end if;
end $$;

create or replace function public.save_order_payment_details(
  _order_id uuid,
  _order_phone text,
  _payment_reference text,
  _payment_sender text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.orders
  set payment_reference = nullif(trim(_payment_reference), ''),
      payment_sender = nullif(trim(_payment_sender), '')
  where id = _order_id
    and phone = _order_phone
    and payment_method::text <> 'cod'
    and status = 'pending';

  if not found then
    raise exception 'Unable to save payment details for this order.';
  end if;
end;
$$;

revoke all on function public.save_order_payment_details(uuid, text, text, text) from public;
grant execute on function public.save_order_payment_details(uuid, text, text, text) to anon, authenticated;
