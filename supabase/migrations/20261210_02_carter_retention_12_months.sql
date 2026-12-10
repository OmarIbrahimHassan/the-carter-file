-- Delete runs (and their run_rooms, by cascade) older than 12 months, daily at 03:00 UTC (D-013).
create extension if not exists pg_cron;
select cron.schedule('carter-retention-12-months', '0 3 * * *',
  $$delete from public.runs where started_at < now() - interval '12 months'$$);
