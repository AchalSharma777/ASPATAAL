/*
# Add facility feedback and photo gallery

## New Tables
- `facility_feedback`
  - `id`: unique feedback identifier (uuid, PK)
  - `facility_id`: facility being reviewed (FK → facilities, CASCADE)
  - `patient_id`: signed-in patient who authored the feedback (FK → profiles, CASCADE, defaults to auth.uid())
  - `rating`: integer 1–5 (NOT NULL, CHECK constraint)
  - `comment`: optional patient comment (text, defaults to '')
  - `created_at`: submission timestamp (timestamptz, defaults to now())
- `facility_photos`
  - `id`: unique photo identifier (uuid, PK)
  - `facility_id`: facility that owns the photo (FK → facilities, CASCADE)
  - `uploaded_by`: facility manager who uploaded it (FK → profiles, CASCADE, defaults to auth.uid())
  - `storage_path`: private Storage object path (text, UNIQUE)
  - `caption`: optional photo caption (text, defaults to '')
  - `category`: `campus` or `rooms` (text, CHECK constraint, defaults to 'campus')
  - `created_at`: upload timestamp (timestamptz, defaults to now())

## Storage
- Creates the private `facility-photos` bucket (public = false).
- Read access: anyone can read objects whose folder name matches an existing facility UUID.
- Write access: only the facility manager (facilities.manager_id = auth.uid()) can upload, update, or delete objects in their facility's folder.

## Security
- `facility_feedback`: public SELECT (reviews are public), authenticated INSERT/UPDATE/DELETE scoped to the author (auth.uid() = patient_id). patient_id defaults to auth.uid() so client inserts without it still pass the WITH CHECK.
- `facility_photos`: public SELECT (photo metadata is visible), authenticated INSERT/UPDATE/DELETE scoped to the facility manager via EXISTS check on facilities.manager_id. uploaded_by defaults to auth.uid().
- Explicit GRANTs added for anon + authenticated roles on both new tables.
- Storage policies enforce that object paths must begin with the facility UUID, preventing cross-facility uploads.

## Important Notes
1. Existing data is unchanged.
2. The bucket is private; the application generates short-lived signed URLs for display.
3. The browser validates file size and type for UX; Storage policies enforce ownership and bucket scope server-side.
*/
CREATE TABLE IF NOT EXISTS public.facility_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id uuid NOT NULL REFERENCES public.facilities(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.facility_feedback ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.facility_feedback TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.facility_feedback TO authenticated;

DROP POLICY IF EXISTS "feedback_public_select" ON public.facility_feedback;
CREATE POLICY "feedback_public_select" ON public.facility_feedback
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "feedback_author_insert" ON public.facility_feedback;
CREATE POLICY "feedback_author_insert" ON public.facility_feedback
FOR INSERT TO authenticated WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "feedback_author_update" ON public.facility_feedback;
CREATE POLICY "feedback_author_update" ON public.facility_feedback
FOR UPDATE TO authenticated USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);

DROP POLICY IF EXISTS "feedback_author_delete" ON public.facility_feedback;
CREATE POLICY "feedback_author_delete" ON public.facility_feedback
FOR DELETE TO authenticated USING (auth.uid() = patient_id);

CREATE INDEX IF NOT EXISTS idx_facility_feedback_facility_id ON public.facility_feedback(facility_id);

CREATE TABLE IF NOT EXISTS public.facility_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id uuid NOT NULL REFERENCES public.facilities(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  caption text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'campus' CHECK (category IN ('campus', 'rooms')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.facility_photos ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.facility_photos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.facility_photos TO authenticated;

DROP POLICY IF EXISTS "facility_photos_public_select" ON public.facility_photos;
CREATE POLICY "facility_photos_public_select" ON public.facility_photos
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "facility_photos_owner_insert" ON public.facility_photos;
CREATE POLICY "facility_photos_owner_insert" ON public.facility_photos
FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = uploaded_by
  AND EXISTS (SELECT 1 FROM public.facilities WHERE facilities.id = facility_photos.facility_id AND facilities.manager_id = auth.uid())
);

DROP POLICY IF EXISTS "facility_photos_owner_update" ON public.facility_photos;
CREATE POLICY "facility_photos_owner_update" ON public.facility_photos
FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.facilities WHERE facilities.id = facility_photos.facility_id AND facilities.manager_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.facilities WHERE facilities.id = facility_photos.facility_id AND facilities.manager_id = auth.uid()));

DROP POLICY IF EXISTS "facility_photos_owner_delete" ON public.facility_photos;
CREATE POLICY "facility_photos_owner_delete" ON public.facility_photos
FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.facilities WHERE facilities.id = facility_photos.facility_id AND facilities.manager_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_facility_photos_facility_id ON public.facility_photos(facility_id);

INSERT INTO storage.buckets (id, name, public)
VALUES ('facility-photos', 'facility-photos', false)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "facility_photo_objects_select" ON storage.objects;
CREATE POLICY "facility_photo_objects_select" ON storage.objects
FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'facility-photos'
  AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
  AND EXISTS (
    SELECT 1 FROM public.facilities
    WHERE facilities.id = ((storage.foldername(name))[1])::uuid
  )
);

DROP POLICY IF EXISTS "facility_photo_objects_insert" ON storage.objects;
CREATE POLICY "facility_photo_objects_insert" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'facility-photos'
  AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
  AND EXISTS (
    SELECT 1 FROM public.facilities
    WHERE facilities.id = ((storage.foldername(name))[1])::uuid
    AND facilities.manager_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "facility_photo_objects_update" ON storage.objects;
CREATE POLICY "facility_photo_objects_update" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'facility-photos'
  AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
  AND EXISTS (
    SELECT 1 FROM public.facilities
    WHERE facilities.id = ((storage.foldername(name))[1])::uuid
    AND facilities.manager_id = auth.uid()
  )
)
WITH CHECK (
  bucket_id = 'facility-photos'
  AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
  AND EXISTS (
    SELECT 1 FROM public.facilities
    WHERE facilities.id = ((storage.foldername(name))[1])::uuid
    AND facilities.manager_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "facility_photo_objects_delete" ON storage.objects;
CREATE POLICY "facility_photo_objects_delete" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'facility-photos'
  AND (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
  AND EXISTS (
    SELECT 1 FROM public.facilities
    WHERE facilities.id = ((storage.foldername(name))[1])::uuid
    AND facilities.manager_id = auth.uid()
  )
);
