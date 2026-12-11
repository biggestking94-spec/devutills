-- Devutills: rename the planned Premium tier to Business.
-- Safe to run in Supabase SQL Editor. Does not activate paid plans or grant access.
begin;

do $$
begin
  if exists (select 1 from public.plans where id = 'premium') then
    if exists (select 1 from public.plans where id = 'business') then
      update public.subscriptions set plan_id = 'business' where plan_id = 'premium';
      delete from public.plans where id = 'premium';
    else
      update public.subscriptions set plan_id = 'business' where plan_id = 'premium';
      update public.plans set id = 'business' where id = 'premium';
    end if;
  end if;
end;
$$;

insert into public.plans
  (id, name, description, price_minor, currency, billing_interval, is_active, features)
values
  ('business', 'Business', 'Team and business workspace', null, 'USD', 'month', false,
   '["All Pro features", "Team workspace", "Member management", "Shared projects"]'::jsonb)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  features = excluded.features,
  updated_at = now();

commit;

-- Verification:
-- select id, name, is_active, features from public.plans order by
--   case id when 'free' then 1 when 'pro' then 2 when 'business' then 3 else 4 end;
