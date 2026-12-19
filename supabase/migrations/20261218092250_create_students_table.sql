/*
# Shiksha Setu - student tracking schema

1. New Tables
- `students` — one row per child registered on the platform.
  - `id` (uuid, primary key)
  - `registration_code` (text, unique, human-friendly code like SS-2024-0001)
  - `full_name`, `date_of_birth`, `gender` (child details)
  - `guardian_name`, `contact_phone` (guardian details)
  - `district`, `block`, `village`, `address` (location)
  - `current_education_level` (never enrolled / dropout / etc.)
  - `school_type_interest` (government / government-aided)
  - `age_group` (derived text: 6-10, 11-14, 15-18)
  - `family_income_annual` (numeric)
  - `special_needs` (text, optional)
  - `verification_status` (pending / verified / rejected)
  - `verified_by`, `verified_at` (admin verification info)
  - `admission_status` (not_started / documents_pending / applied / admitted / enrolled)
  - `admission_school`, `admission_class`, `admission_date`
  - `notes` (text)
  - `created_at`, `updated_at` (timestamps)

2. Security
- Enable RLS on `students`.
- This is a single-tenant, no-sign-in demonstration platform, so all rows are
  intentionally shared: grant and allow full CRUD to `anon` + `authenticated`.
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code text UNIQUE NOT NULL DEFAULT ('SS-' || to_char(now(), 'YYYY') || '-' || lpad((floor(random() * 9000) + 1000)::text, 4, '0')),
  full_name text NOT NULL,
  date_of_birth date NOT NULL,
  gender text NOT NULL CHECK (gender IN ('male', 'female', 'other')),
  guardian_name text NOT NULL,
  contact_phone text NOT NULL,
  district text NOT NULL,
  block text,
  village text,
  address text,
  current_education_level text NOT NULL DEFAULT 'never_enrolled' CHECK (current_education_level IN ('never_enrolled', 'dropped_out', 'migrated', 'transferred')),
  school_type_interest text NOT NULL DEFAULT 'government' CHECK (school_type_interest IN ('government', 'government_aided')),
  age_group text NOT NULL DEFAULT '6-10' CHECK (age_group IN ('6-10', '11-14', '15-18')),
  family_income_annual numeric,
  special_needs text,
  verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verified_by text,
  verified_at timestamptz,
  admission_status text NOT NULL DEFAULT 'not_started' CHECK (admission_status IN ('not_started', 'documents_pending', 'applied', 'admitted', 'enrolled')),
  admission_school text,
  admission_class text,
  admission_date date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON students TO anon, authenticated;

DROP POLICY IF EXISTS "Public can view students" ON students;
CREATE POLICY "Public can view students" ON students
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can register students" ON students;
CREATE POLICY "Public can register students" ON students
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update students" ON students;
CREATE POLICY "Public can update students" ON students
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public can remove students" ON students;
CREATE POLICY "Public can remove students" ON students
FOR DELETE TO anon, authenticated USING (true);
