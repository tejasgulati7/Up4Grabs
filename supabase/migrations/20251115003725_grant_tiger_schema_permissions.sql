-- Grant permissions on tiger schema to allow usage of geography types
-- This is needed for Supabase functions to create/use tiger.geography columns
grant usage on schema "tiger" to postgres;
grant usage on schema "tiger" to service_role;
grant usage on schema "tiger" to authenticated;
grant usage on schema "tiger" to anon;

-- Grant execute permissions on PostGIS functions
grant execute on all functions in schema "tiger" to postgres;
grant execute on all functions in schema "tiger" to service_role;
grant execute on all functions in schema "tiger" to authenticated;
grant execute on all functions in schema "tiger" to anon;

-- Grant usage on types (needed for tiger.geography type)
grant usage on type tiger.geography to postgres;
grant usage on type tiger.geography to service_role;
grant usage on type tiger.geography to authenticated;
grant usage on type tiger.geography to anon;

