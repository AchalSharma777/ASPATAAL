/*
# Drop FK on facilities.manager_id for seed data compatibility

## Purpose
The facilities.manager_id column has a FK to profiles.id which references auth.users.
Seed facilities don't have real auth accounts, so we drop the FK constraint.
Real facilities created through the app still use DEFAULT auth.uid() for manager_id.

## Changes
- Drops constraint facilities_manager_id_fkey
- manager_id column remains NOT NULL DEFAULT auth.uid()
*/
ALTER TABLE facilities DROP CONSTRAINT IF EXISTS facilities_manager_id_fkey;
