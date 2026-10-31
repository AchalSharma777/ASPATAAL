/*
# ASPATAAL Seed Data

## Purpose
Populates the database with realistic demo facilities, doctors, equipment, and slots so the platform is browsable and testable immediately.

## Data Inserted
1. Three demo facilities (private clinic, private hospital, government hospital) in Mumbai
2. Medical equipment for each facility with quality ratings
3. Six doctors with qualifications and specializations
4. 15-minute slots for today and tomorrow (9 AM - 5 PM) with some randomly marked as booked

## Important Notes
1. Seed facilities use random UUIDs as manager_id (FK was dropped since no real auth user exists for seed data).
2. These facilities are publicly viewable but not editable via the facility dashboard.
3. Some slots are pre-booked to show realistic availability.
*/
DO $$ 
DECLARE 
  fac1_id uuid := gen_random_uuid();
  fac2_id uuid := gen_random_uuid();
  fac3_id uuid := gen_random_uuid();
  doc1_id uuid := gen_random_uuid();
  doc2_id uuid := gen_random_uuid();
  doc3_id uuid := gen_random_uuid();
  doc4_id uuid := gen_random_uuid();
  doc5_id uuid := gen_random_uuid();
  doc6_id uuid := gen_random_uuid();
  base_time timestamptz;
  slot_start timestamptz;
  i integer;
  rand_val double precision;
BEGIN
  INSERT INTO facilities (id, manager_id, name, type, city, address, phone, description, subscription_status, slot_price, total_beds, available_beds)
  VALUES
    (fac1_id, gen_random_uuid(), 'Sunrise Family Clinic', 'private_clinic', 'Mumbai', '12 Marine Drive, Churchgate, Mumbai 400020', '+91 98200 11234', 'A trusted neighbourhood clinic offering general physician consultations, preventive health checkups, and minor procedures. Known for short wait times and friendly staff.', 'active', 500, 10, 4),
    (fac2_id, gen_random_uuid(), 'Apex Multi-Specialty Hospital', 'private_hospital', 'Mumbai', '45 Linking Road, Bandra West, Mumbai 400050', '+91 98200 56789', 'A 200-bed multi-specialty hospital with state-of-the-art operation theatres, ICU, and diagnostic services. Specialists available across cardiology, orthopedics, pediatrics, and more.', 'active', 800, 200, 35),
    (fac3_id, gen_random_uuid(), 'Government General Hospital', 'government_hospital', 'Mumbai', '1 J.J. Hospital Road, Byculla, Mumbai 400008', '+91 22 2373 5555', 'A government-run general hospital providing affordable healthcare to all. Offers free OPD consultations and subsidized diagnostic services. Well-equipped emergency department.', 'active', 200, 500, 80)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO equipment (facility_id, name, quantity, quality_rating)
  VALUES
    (fac1_id, 'Digital Blood Pressure Monitor', 2, 5),
    (fac1_id, 'ECG Machine', 1, 4),
    (fac1_id, 'Nebulizer', 3, 4),
    (fac1_id, 'Glucose Meter', 4, 5),
    (fac1_id, 'Pulse Oximeter', 5, 5)
  ON CONFLICT DO NOTHING;

  INSERT INTO equipment (facility_id, name, quantity, quality_rating)
  VALUES
    (fac2_id, 'MRI Scanner', 1, 5),
    (fac2_id, 'CT Scanner', 1, 5),
    (fac2_id, 'X-Ray Machine', 2, 4),
    (fac2_id, 'Ultrasound Machine', 3, 5),
    (fac2_id, 'Ventilator', 10, 5),
    (fac2_id, 'ICU Monitor', 15, 5),
    (fac2_id, 'Defibrillator', 6, 4),
    (fac2_id, 'Dialysis Machine', 4, 4)
  ON CONFLICT DO NOTHING;

  INSERT INTO equipment (facility_id, name, quantity, quality_rating)
  VALUES
    (fac3_id, 'X-Ray Machine', 1, 3),
    (fac3_id, 'Ultrasound Machine', 2, 3),
    (fac3_id, 'ECG Machine', 2, 3),
    (fac3_id, 'Ventilator', 5, 3),
    (fac3_id, 'Blood Analyzer', 3, 4),
    (fac3_id, 'Surgical Microscope', 1, 3)
  ON CONFLICT DO NOTHING;

  INSERT INTO doctors (id, facility_id, name, qualification, specialization, bio)
  VALUES
    (doc1_id, fac1_id, 'Dr. Anjali Deshmukh', 'MBBS, MD - General Medicine', 'General Physician', '15 years of experience in family medicine and preventive care.'),
    (doc2_id, fac1_id, 'Dr. Rajesh Iyer', 'MBBS, MD - Pediatrics', 'Pediatrician', 'Specializes in child health, vaccinations, and growth monitoring.'),
    (doc3_id, fac2_id, 'Dr. Meera Nair', 'MBBS, MD, DM - Cardiology', 'Cardiologist', 'Interventional cardiologist with expertise in angioplasty and heart failure management.'),
    (doc4_id, fac2_id, 'Dr. Vikram Singh', 'MBBS, MS - Orthopedics', 'Orthopedic Surgeon', 'Joint replacement and sports injury specialist with 20+ years of experience.'),
    (doc5_id, fac2_id, 'Dr. Priya Kapoor', 'MBBS, MD - Pediatrics', 'Pediatrician', 'Neonatal and pediatric intensive care expert.'),
    (doc6_id, fac3_id, 'Dr. Suresh Patil', 'MBBS, MD - General Medicine', 'General Physician', 'Government OPD doctor serving the community for 25 years.')
  ON CONFLICT (id) DO NOTHING;

  -- Today's slots (9 AM - 5 PM, future only)
  base_time := date_trunc('day', now()) + interval '9 hours';
  FOR i IN 0..31 LOOP
    slot_start := base_time + (i || ' minutes')::interval * 15;
    IF slot_start > now() THEN
      rand_val := random();
      INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
      VALUES (gen_random_uuid(), doc1_id, fac1_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.2 THEN 'booked' ELSE 'open' END)
      ON CONFLICT DO NOTHING;
      rand_val := random();
      INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
      VALUES (gen_random_uuid(), doc2_id, fac1_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.15 THEN 'booked' ELSE 'open' END)
      ON CONFLICT DO NOTHING;
      rand_val := random();
      INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
      VALUES (gen_random_uuid(), doc3_id, fac2_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.3 THEN 'booked' ELSE 'open' END)
      ON CONFLICT DO NOTHING;
      rand_val := random();
      INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
      VALUES (gen_random_uuid(), doc4_id, fac2_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.25 THEN 'booked' ELSE 'open' END)
      ON CONFLICT DO NOTHING;
      rand_val := random();
      INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
      VALUES (gen_random_uuid(), doc5_id, fac2_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.2 THEN 'booked' ELSE 'open' END)
      ON CONFLICT DO NOTHING;
      rand_val := random();
      INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
      VALUES (gen_random_uuid(), doc6_id, fac3_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.35 THEN 'booked' ELSE 'open' END)
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;

  -- Tomorrow's slots
  base_time := date_trunc('day', now()) + interval '1 day' + interval '9 hours';
  FOR i IN 0..31 LOOP
    slot_start := base_time + (i || ' minutes')::interval * 15;
    rand_val := random();
    INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
    VALUES (gen_random_uuid(), doc1_id, fac1_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.2 THEN 'booked' ELSE 'open' END)
    ON CONFLICT DO NOTHING;
    rand_val := random();
    INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
    VALUES (gen_random_uuid(), doc2_id, fac1_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.15 THEN 'booked' ELSE 'open' END)
    ON CONFLICT DO NOTHING;
    rand_val := random();
    INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
    VALUES (gen_random_uuid(), doc3_id, fac2_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.3 THEN 'booked' ELSE 'open' END)
    ON CONFLICT DO NOTHING;
    rand_val := random();
    INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
    VALUES (gen_random_uuid(), doc4_id, fac2_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.25 THEN 'booked' ELSE 'open' END)
    ON CONFLICT DO NOTHING;
    rand_val := random();
    INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
    VALUES (gen_random_uuid(), doc5_id, fac2_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.2 THEN 'booked' ELSE 'open' END)
    ON CONFLICT DO NOTHING;
    rand_val := random();
    INSERT INTO slots (id, doctor_id, facility_id, start_time, end_time, status)
    VALUES (gen_random_uuid(), doc6_id, fac3_id, slot_start, slot_start + interval '15 minutes', CASE WHEN rand_val < 0.35 THEN 'booked' ELSE 'open' END)
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;
