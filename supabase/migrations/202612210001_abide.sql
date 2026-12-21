-- Each library belongs to the verified Supabase Auth subject.
create table public.abide_libraries (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0 check (revision >= 0),
  timezone text not null default 'UTC',
  progress jsonb check (jsonb_typeof(progress) = 'object' and octet_length(progress::text) <= 2000000),
  updated_at timestamptz not null default now()
);
alter table public.abide_libraries enable row level security;
revoke all on public.abide_libraries from public, anon, authenticated;
grant select on public.abide_libraries to authenticated;
grant insert(owner_id,timezone) on public.abide_libraries to authenticated;
grant update(progress,revision,updated_at) on public.abide_libraries to authenticated;
create policy "Own library only" on public.abide_libraries to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create function public.abide_library(expected_id uuid, device_zone text)
returns public.abide_libraries language plpgsql security invoker set search_path = '' as $$
declare result public.abide_libraries;
begin
  if auth.uid() is null or expected_id is distinct from auth.uid() then
    raise insufficient_privilege;
  end if;
  select * into result from public.abide_libraries where owner_id = expected_id;
  if not found then
    if not exists(select 1 from pg_timezone_names where name=device_zone) then device_zone := 'UTC'; end if;
    insert into public.abide_libraries(owner_id,timezone) values(expected_id,device_zone)
      on conflict(owner_id) do nothing;
    select * into strict result from public.abide_libraries where owner_id = expected_id;
  end if;
  return result;
end $$;

create function public.abide_save(expected_id uuid, expected_revision bigint, snapshot jsonb, rated boolean, importing boolean)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  current_row public.abide_libraries;
  practice_days jsonb;
  today text;
begin
  if auth.uid() is null or expected_id is distinct from auth.uid() then raise insufficient_privilege; end if;
  select * into current_row from public.abide_libraries where owner_id=expected_id for update;
  if not found or current_row.revision is distinct from expected_revision then
    return jsonb_build_object('conflict',true);
  end if;
  if jsonb_typeof(snapshot->'cards') is distinct from 'array' then raise invalid_parameter_value; end if;
  today := to_char(now() at time zone current_row.timezone,'YYYY-MM-DD');
  select coalesce(jsonb_agg(distinct d order by d),'[]'::jsonb) into practice_days
  from jsonb_array_elements_text(
    coalesce(current_row.progress->'days','[]'::jsonb)
    || case when importing then coalesce(snapshot->'days','[]'::jsonb) else '[]'::jsonb end
    || case when rated then jsonb_build_array(today) else '[]'::jsonb end
  ) dates(d)
  where d ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and d <= today;
  update public.abide_libraries set progress=jsonb_set(snapshot,'{days}',practice_days),
    revision=revision+1,updated_at=now() where owner_id=expected_id;
  return jsonb_build_object('revision',expected_revision+1,'days',practice_days);
end $$;

-- Restrict privileged deletion to the current Auth user. Only the invoker
-- wrapper belongs to the PostgREST-exposed schema.
create schema if not exists abide_private;
revoke all on schema abide_private from public,anon;
grant usage on schema abide_private to authenticated;
create function abide_private.remove_self(expected_id uuid, expected_revision bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or expected_id is distinct from auth.uid() then raise insufficient_privilege; end if;
  perform 1 from public.abide_libraries where owner_id=auth.uid() and revision=expected_revision for update;
  if not found then return false; end if;
  delete from auth.users where id=auth.uid();
  return found;
end $$;
revoke all on function abide_private.remove_self(uuid,bigint) from public,anon;
grant execute on function abide_private.remove_self(uuid,bigint) to authenticated;

create function public.abide_delete(expected_id uuid, expected_revision bigint)
returns boolean language sql security invoker set search_path = '' as $$
  select abide_private.remove_self(expected_id,expected_revision);
$$;
revoke all on function public.abide_library(uuid,text), public.abide_save(uuid,bigint,jsonb,boolean,boolean), public.abide_delete(uuid,bigint) from public,anon;
grant execute on function public.abide_library(uuid,text), public.abide_save(uuid,bigint,jsonb,boolean,boolean), public.abide_delete(uuid,bigint) to authenticated;
