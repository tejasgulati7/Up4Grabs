-- Sync local handle_new_user() trigger with production version
-- Fixes publicCenter geography type conversion for local testing

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, tiger
AS $$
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
    case
      when new.raw_user_meta_data ? 'publicCenter'
        and new.raw_user_meta_data->'publicCenter' ? 'lat'
        and new.raw_user_meta_data->'publicCenter' ? 'lng'
      then
        ST_SetSRID(
          ST_MakePoint(
            (new.raw_user_meta_data->'publicCenter'->>'lng')::double precision,
            (new.raw_user_meta_data->'publicCenter'->>'lat')::double precision
          ),
          4326
        )::geography
      else null
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
