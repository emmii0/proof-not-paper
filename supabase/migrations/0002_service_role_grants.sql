-- The server uses the secret key, which acts as the service_role.
-- Newer Supabase projects no longer grant it table access by default, so grant exactly what the app uses.
-- No DELETE anywhere; challenges and submissions are never updated (reviews are upserted).
grant usage on schema public to service_role;
grant select, insert         on table public.challenges  to service_role;
grant select, insert         on table public.submissions to service_role;
grant select, insert, update on table public.reviews     to service_role;
