-- Devutills plan limits and server-enforced usage.
-- Run once in Supabase SQL Editor. Paid plans remain inactive until billing is verified.

begin;

update public.plans
set features = case id
  when 'free' then jsonb_build_object(
    'limits', jsonb_build_object('projects', 5, 'code_execution_monthly', 50, 'team_members', 1),
    'features', jsonb_build_object('core_tools', true, 'pro_tools', false, 'team_workspace', false)
  )
  when 'pro' then jsonb_build_object(
    'limits', jsonb_build_object('projects', 100, 'code_execution_monthly', 3000, 'team_members', 1),
    'features', jsonb_build_object('core_tools', true, 'pro_tools', true, 'team_workspace', false)
  )
  when 'business' then jsonb_build_object(
    'limits', jsonb_build_object('projects', -1, 'code_execution_monthly', 10000, 'team_members', 5),
    'features', jsonb_build_object('core_tools', true, 'pro_tools', true, 'team_workspace', true)
  )
  else features
end,
updated_at = now()
where id in ('free', 'pro', 'business');

create or replace function public.devutills_effective_plan_id(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select s.plan_id
    from public.subscriptions s
    join public.plans p on p.id = s.plan_id
    where s.user_id = p_user_id
      and s.status in ('active', 'trialing')
      and p.is_active = true
      and (s.current_period_end is null or s.current_period_end > now())
    order by s.created_at desc
    limit 1
  ), 'free');
$$;

revoke all on function public.devutills_effective_plan_id(uuid) from public, anon, authenticated;
grant execute on function public.devutills_effective_plan_id(uuid) to service_role;

create or replace function public.devutills_enforce_project_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan_id text;
  v_limit integer;
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  v_plan_id := public.devutills_effective_plan_id(new.user_id);

  select coalesce((p.features #>> '{limits,projects}')::integer, 5)
    into v_limit
  from public.plans p
  where p.id = v_plan_id;

  if v_limit is null then v_limit := 5; end if;
  if v_limit >= 0 then
    select count(*)::integer into v_count
    from public.projects
    where user_id = new.user_id;

    if v_count >= v_limit then
      raise exception using
        errcode = 'P0001',
        message = 'PROJECT_LIMIT_REACHED',
        detail = format('Your %s plan allows up to %s saved projects.', v_plan_id, v_limit);
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists projects_enforce_plan_limit on public.projects;
create trigger projects_enforce_plan_limit
before insert on public.projects
for each row execute function public.devutills_enforce_project_limit();

create or replace function public.devutills_consume_usage(
  p_user_id uuid,
  p_event_key text,
  p_quantity integer default 1,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan_id text;
  v_limit integer;
  v_used integer;
begin
  if p_event_key <> 'code_execution' then
    raise exception using errcode = '22023', message = 'UNSUPPORTED_USAGE_EVENT';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 1 then
    raise exception using errcode = '22023', message = 'INVALID_USAGE_QUANTITY';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text || ':code_execution', 0));
  v_plan_id := public.devutills_effective_plan_id(p_user_id);

  select coalesce((p.features #>> '{limits,code_execution_monthly}')::integer, 50)
    into v_limit
  from public.plans p
  where p.id = v_plan_id;

  if v_limit is null then v_limit := 50; end if;

  select coalesce(sum(u.quantity), 0)::integer into v_used
  from public.usage_events u
  where u.user_id = p_user_id
    and u.event_key = p_event_key
    and u.occurred_at >= date_trunc('month', now())
    and u.occurred_at < date_trunc('month', now()) + interval '1 month';

  if v_used + p_quantity > v_limit then
    return jsonb_build_object(
      'allowed', false, 'reason', 'USAGE_LIMIT_REACHED',
      'plan_id', v_plan_id, 'used', v_used, 'limit', v_limit,
      'period_start', date_trunc('month', now())
    );
  end if;

  insert into public.usage_events (user_id, event_key, quantity, metadata)
  values (p_user_id, p_event_key, p_quantity, coalesce(p_metadata, '{}'::jsonb));

  return jsonb_build_object(
    'allowed', true, 'plan_id', v_plan_id, 'used', v_used + p_quantity,
    'limit', v_limit, 'remaining', greatest(v_limit - v_used - p_quantity, 0),
    'period_start', date_trunc('month', now())
  );
end;
$$;

revoke all on function public.devutills_consume_usage(uuid, text, integer, jsonb) from public, anon, authenticated;
grant execute on function public.devutills_consume_usage(uuid, text, integer, jsonb) to service_role;

create or replace function public.devutills_get_entitlements(p_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_plan_id text;
  v_plan public.plans%rowtype;
  v_projects integer;
  v_usage integer;
  v_limit integer;
begin
  v_plan_id := public.devutills_effective_plan_id(p_user_id);
  select * into v_plan from public.plans where id = v_plan_id;
  if not found then
    select * into v_plan from public.plans where id = 'free';
    v_plan_id := 'free';
  end if;

  select count(*)::integer into v_projects
  from public.projects where user_id = p_user_id;

  select coalesce(sum(quantity), 0)::integer into v_usage
  from public.usage_events
  where user_id = p_user_id
    and event_key = 'code_execution'
    and occurred_at >= date_trunc('month', now())
    and occurred_at < date_trunc('month', now()) + interval '1 month';

  v_limit := coalesce((v_plan.features #>> '{limits,code_execution_monthly}')::integer, 50);

  return jsonb_build_object(
    'plan', jsonb_build_object('id', v_plan.id, 'name', v_plan.name, 'description', v_plan.description),
    'features', v_plan.features,
    'usage', jsonb_build_object(
      'projects', jsonb_build_object(
        'used', v_projects,
        'limit', coalesce((v_plan.features #>> '{limits,projects}')::integer, 5)
      ),
      'code_execution', jsonb_build_object(
        'used', v_usage, 'limit', v_limit,
        'remaining', greatest(v_limit - v_usage, 0),
        'period', 'calendar_month'
      )
    )
  );
end;
$$;

revoke all on function public.devutills_get_entitlements(uuid) from public, anon, authenticated;
grant execute on function public.devutills_get_entitlements(uuid) to service_role;

commit;
