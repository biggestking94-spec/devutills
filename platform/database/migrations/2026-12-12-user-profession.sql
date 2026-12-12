-- Devutills: add user profession for first-login personalization.
begin;

alter table public.profiles
  add column if not exists profession text;

alter table public.profiles
  drop constraint if exists profiles_profession_check;

alter table public.profiles
  add constraint profiles_profession_check
  check (profession is null or profession in (
    'entrepreneur', 'designer', 'developer', 'cybersecurity', 'other'
  ));

comment on column public.profiles.profession is
  'Optional user-selected professional field used to personalize tool discovery.';

commit;
