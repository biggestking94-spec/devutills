-- Devutills: support multiple professional fields per user.
begin;
alter table public.profiles
  add column if not exists professions text[] not null default '{}';
update public.profiles
set professions = array[profession]
where profession is not null and cardinality(professions) = 0;
alter table public.profiles drop constraint if exists profiles_professions_check;
alter table public.profiles add constraint profiles_professions_check
check (professions <@ array['entrepreneur', 'designer', 'developer', 'cybersecurity', 'other']::text[]);
comment on column public.profiles.professions is
  'One or more user-selected professional fields used to personalize tool discovery.';
commit;
