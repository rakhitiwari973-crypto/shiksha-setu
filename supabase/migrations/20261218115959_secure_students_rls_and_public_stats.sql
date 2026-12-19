/*
# Protect student personal data behind admin sign-in

1. Security changes
- Previously anyone (even without an account) could read, change, and delete
  every child's personal record. Now only signed-in admin/staff accounts can
  view or edit student records.
- Anonymous visitors can still SUBMIT a new registration (that is the whole
  point of the platform), but they cannot read any records afterwards.
- A new safe statistics function `get_public_stats()` exposes ONLY anonymous,
  district-level counts (how many children, verified, enrolled, girls, boys).
  It never exposes names, phones, addresses, or registration codes.

2. Changed policies on `students`
- SELECT  -> authenticated only (admin/staff can browse records).
- UPDATE  -> authenticated only (verification + admission workflow).
- DELETE  -> authenticated only.
- INSERT  -> stays open to everyone (public registration form).
- Grants updated to match: anon keeps only INSERT.

3. New function
- `get_public_stats()` (SECURITY DEFINER, read-only aggregates grouped by
  district). Execute granted to anon + authenticated; revoked from PUBLIC.

No table columns or data were changed; all existing student rows remain.
*/

REVOKE SELECT, UPDATE, DELETE ON students FROM anon;

DROP POLICY IF EXISTS "Public can view students" ON students;
CREATE POLICY "Staff can view students"
ON students FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Public can update students" ON students;
CREATE POLICY "Staff can update students"
ON students FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Public can remove students" ON students;
CREATE POLICY "Staff can remove students"
ON students FOR DELETE
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Public can register students" ON students;
CREATE POLICY "Anyone can submit a registration"
ON students FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE OR REPLACE FUNCTION get_public_stats()
RETURNS TABLE (
  district text,
  total bigint,
  verified bigint,
  pending bigint,
  enrolled bigint,
  girls bigint,
  boys bigint,
  special_needs bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    s.district::text,
    count(*)::bigint,
    count(*) FILTER (WHERE s.verification_status = 'verified')::bigint,
    count(*) FILTER (WHERE s.verification_status = 'pending')::bigint,
    count(*) FILTER (WHERE s.admission_status = 'enrolled')::bigint,
    count(*) FILTER (WHERE s.gender = 'female')::bigint,
    count(*) FILTER (WHERE s.gender = 'male')::bigint,
    count(*) FILTER (WHERE s.special_needs IS NOT NULL AND s.special_needs <> '')::bigint
  FROM students s
  GROUP BY s.district
  ORDER BY s.district;
$$;

REVOKE EXECUTE ON FUNCTION get_public_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_public_stats() TO anon, authenticated;
