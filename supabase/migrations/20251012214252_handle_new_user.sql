create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public."User" (
    id, "displayName", role, "ratingAvg", "ratingCount", "createdAt",
    "photoUrl", "city", "publicCenter"
  )
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'displayName',''),
             split_part(coalesce(new.email,''),'@',1)),
    'user',
    0,
    0,
    now(),
    nullif(new.raw_user_meta_data->>'photoUrl',''),
    nullif(new.raw_user_meta_data->>'city',''),
    coalesce(to_jsonb(new.raw_user_meta_data->'publicCenter'), 'false'::jsonb)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
