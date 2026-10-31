/*
# ASPATAAL Core Schema - Profiles, Facilities, Doctors, Equipment, Slots, Bookings

## Purpose
Creates the complete database structure for ASPATAAL, a healthcare slot booking platform where patients can browse facilities, compare resources, view real-time doctor availability, and book 15-minute consultation slots.

## New Tables

### profiles
Stores user metadata for both patients and facility managers.
- id (uuid, PK, references auth.users)
- full_name (text, user's display name)
- phone (text, contact number)
- role (text: 'patient' or 'facility_manager')
- created_at (timestamptz)

### facilities
Healthcare facilities (clinics, private hospitals, government hospitals) registered on the platform.
- id (uuid, PK)
- manager_id (uuid, references profiles.id, the facility manager who registered it)
- name (text, facility name)
- type (text: 'private_clinic' | 'private_hospital' | 'government_hospital')
- city (text, city where the facility is located)
- address (text, full address)
- phone (text, contact number)
- description (text, optional about text)
- subscription_status (text: 'active' | 'inactive', default 'inactive')
- slot_price (integer, price per 15-min slot in Rupees)
- total_beds (integer, total bed capacity)
- available_beds (integer, currently available beds)
- created_at (timestamptz)

### equipment
Medical equipment entries for each facility, with quality rating.
- id (uuid, PK)
- facility_id (uuid, references facilities.id)
- name (text, equipment name e.g. "X-Ray Machine")
- quantity (integer, number of units)
- quality_rating (integer, 1-5 star rating)
- created_at (timestamptz)

### doctors
Doctors associated with a facility, with qualifications and specialization.
- id (uuid, PK)
- facility_id (uuid, references facilities.id)
- name (text, doctor's name)
- qualification (text, e.g. "MBBS, MD - Cardiology")
- specialization (text, e.g. "Cardiologist")
- bio (text, optional short bio)
- created_at (timestamptz)

### slots
Individual 15-minute time slots for each doctor. Generated when a facility sets working hours.
- id (uuid, PK)
- doctor_id (uuid, references doctors.id)
- facility_id (uuid, references facilities.id)
- start_time (timestamptz, when the slot begins)
- end_time (timestamptz, when the slot ends, always start_time + 15 minutes)
- status (text: 'open' | 'booked', default 'open')
- created_at (timestamptz)

### bookings
A patient's booking for a specific slot, with a unique booking code.
- id (uuid, PK)
- slot_id (uuid, references slots.id, unique - one booking per slot)
- patient_id (uuid, references profiles.id, the patient who booked)
- facility_id (uuid, references facilities.id)
- doctor_id (uuid, references doctors.id)
- booking_code (text, unique, a short alphanumeric code for the ticket)
- status (text: 'confirmed' | 'completed' | 'cancelled', default 'confirmed')
- created_at (timestamptz)

## Security (RLS)
- profiles: owner-scoped (authenticated users see/edit only their own profile)
- facilities: public SELECT (patients need to browse), owner-scoped INSERT/UPDATE/DELETE (only the facility manager can modify their own facility)
- equipment: public SELECT, owner-scoped INSERT/UPDATE/DELETE (through facility ownership)
- doctors: public SELECT, owner-scoped INSERT/UPDATE/DELETE (through facility ownership)
- slots: public SELECT (patients need to see availability), owner-scoped INSERT/UPDATE/DELETE (through facility ownership). UPDATE is also allowed for the patient who owns the booking on that slot — but since bookings are separate, slot status changes happen through the facility dashboard or booking flow.
- bookings: owner-scoped (patients see only their own bookings), public INSERT (a logged-in patient can create their own booking), owner-scoped UPDATE/DELETE

## Important Notes
1. All public SELECT policies use TO anon, authenticated so that browsing works even without login (facility listings, doctor schedules). However, booking requires authentication.
2. Facility managers can only modify data for facilities they own (manager_id = auth.uid()).
3. Patients can only see their own bookings.
4. Booking inserts are allowed for any authenticated user (they are booking for themselves). The patient_id defaults to auth.uid().
5. Slot updates are restricted to the facility owner (through facility ownership check).
*/
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text,
  role text NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'facility_manager')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  manager_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('private_clinic', 'private_hospital', 'government_hospital')),
  city text NOT NULL,
  address text NOT NULL,
  phone text NOT NULL,
  description text DEFAULT '',
  subscription_status text NOT NULL DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'inactive')),
  slot_price integer NOT NULL DEFAULT 500,
  total_beds integer NOT NULL DEFAULT 0,
  available_beds integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "facilities_public_select" ON facilities;
CREATE POLICY "facilities_public_select" ON facilities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "facilities_owner_insert" ON facilities;
CREATE POLICY "facilities_owner_insert" ON facilities FOR INSERT TO authenticated WITH CHECK (auth.uid() = manager_id);
DROP POLICY IF EXISTS "facilities_owner_update" ON facilities;
CREATE POLICY "facilities_owner_update" ON facilities FOR UPDATE TO authenticated USING (auth.uid() = manager_id) WITH CHECK (auth.uid() = manager_id);
DROP POLICY IF EXISTS "facilities_owner_delete" ON facilities;
CREATE POLICY "facilities_owner_delete" ON facilities FOR DELETE TO authenticated USING (auth.uid() = manager_id);

CREATE TABLE IF NOT EXISTS equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id uuid NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  name text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  quality_rating integer NOT NULL DEFAULT 3 CHECK (quality_rating >= 1 AND quality_rating <= 5),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "equipment_public_select" ON equipment;
CREATE POLICY "equipment_public_select" ON equipment FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "equipment_owner_insert" ON equipment;
CREATE POLICY "equipment_owner_insert" ON equipment FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = equipment.facility_id AND facilities.manager_id = auth.uid()));
DROP POLICY IF EXISTS "equipment_owner_update" ON equipment;
CREATE POLICY "equipment_owner_update" ON equipment FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = equipment.facility_id AND facilities.manager_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = equipment.facility_id AND facilities.manager_id = auth.uid()));
DROP POLICY IF EXISTS "equipment_owner_delete" ON equipment;
CREATE POLICY "equipment_owner_delete" ON equipment FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = equipment.facility_id AND facilities.manager_id = auth.uid()));

CREATE TABLE IF NOT EXISTS doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  facility_id uuid NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  name text NOT NULL,
  qualification text NOT NULL,
  specialization text NOT NULL,
  bio text DEFAULT '',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "doctors_public_select" ON doctors;
CREATE POLICY "doctors_public_select" ON doctors FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "doctors_owner_insert" ON doctors;
CREATE POLICY "doctors_owner_insert" ON doctors FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = doctors.facility_id AND facilities.manager_id = auth.uid()));
DROP POLICY IF EXISTS "doctors_owner_update" ON doctors;
CREATE POLICY "doctors_owner_update" ON doctors FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = doctors.facility_id AND facilities.manager_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = doctors.facility_id AND facilities.manager_id = auth.uid()));
DROP POLICY IF EXISTS "doctors_owner_delete" ON doctors;
CREATE POLICY "doctors_owner_delete" ON doctors FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = doctors.facility_id AND facilities.manager_id = auth.uid()));

CREATE TABLE IF NOT EXISTS slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  facility_id uuid NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'booked')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE slots ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "slots_public_select" ON slots;
CREATE POLICY "slots_public_select" ON slots FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "slots_owner_insert" ON slots;
CREATE POLICY "slots_owner_insert" ON slots FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = slots.facility_id AND facilities.manager_id = auth.uid()));
DROP POLICY IF EXISTS "slots_owner_update" ON slots;
CREATE POLICY "slots_owner_update" ON slots FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = slots.facility_id AND facilities.manager_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = slots.facility_id AND facilities.manager_id = auth.uid()));
DROP POLICY IF EXISTS "slots_owner_delete" ON slots;
CREATE POLICY "slots_owner_delete" ON slots FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM facilities WHERE facilities.id = slots.facility_id AND facilities.manager_id = auth.uid()));

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id uuid NOT NULL UNIQUE REFERENCES slots(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  facility_id uuid NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  booking_code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "bookings_patient_select" ON bookings;
CREATE POLICY "bookings_patient_select" ON bookings FOR SELECT TO authenticated USING (auth.uid() = patient_id);
DROP POLICY IF EXISTS "bookings_patient_insert" ON bookings;
CREATE POLICY "bookings_patient_insert" ON bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = patient_id);
DROP POLICY IF EXISTS "bookings_patient_update" ON bookings;
CREATE POLICY "bookings_patient_update" ON bookings FOR UPDATE TO authenticated USING (auth.uid() = patient_id) WITH CHECK (auth.uid() = patient_id);
DROP POLICY IF EXISTS "bookings_owner_delete" ON bookings;
CREATE POLICY "bookings_owner_delete" ON bookings FOR DELETE TO authenticated USING (auth.uid() = patient_id);

CREATE INDEX IF NOT EXISTS idx_facilities_city ON facilities(city);
CREATE INDEX IF NOT EXISTS idx_facilities_type ON facilities(type);
CREATE INDEX IF NOT EXISTS idx_equipment_facility_id ON equipment(facility_id);
CREATE INDEX IF NOT EXISTS idx_doctors_facility_id ON doctors(facility_id);
CREATE INDEX IF NOT EXISTS idx_slots_doctor_id ON slots(doctor_id);
CREATE INDEX IF NOT EXISTS idx_slots_facility_id ON slots(facility_id);
CREATE INDEX IF NOT EXISTS idx_slots_start_time ON slots(start_time);
CREATE INDEX IF NOT EXISTS idx_slots_status ON slots(status);
CREATE INDEX IF NOT EXISTS idx_bookings_patient_id ON bookings(patient_id);
CREATE INDEX IF NOT EXISTS idx_bookings_slot_id ON bookings(slot_id);
CREATE INDEX IF NOT EXISTS idx_bookings_facility_id ON bookings(facility_id);
