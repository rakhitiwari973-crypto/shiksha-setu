/*
# Seed fictional student data for demonstration

1. New Data
- Inserts 24 fictional student records across 8 districts of Bihar with
  realistic names, ages, education levels, verification and admission statuses.
- Safe to re-run: uses WHERE NOT EXISTS so no duplicates are created.

2. Security
- No security changes.
*/

INSERT INTO students (
  full_name, date_of_birth, gender, guardian_name, contact_phone,
  district, block, village, current_education_level, school_type_interest,
  age_group, family_income_annual, special_needs,
  verification_status, verified_by, verified_at,
  admission_status, admission_school, admission_class, admission_date, notes
)
SELECT * FROM (VALUES
  ('Aarav Kumar', '2016-03-12'::date, 'male', 'Suresh Kumar', '+91 98765 43201', 'Patna', 'Danapur', 'Khagaul', 'never_enrolled', 'government', '6-10', 72000::numeric, NULL, 'verified', 'Admin Sharma', now() - interval '12 days', 'enrolled', 'Govt. Middle School Khagaul', 'Class 3', (now() - interval '5 days')::date, 'Family identified during community survey.'),
  ('Priya Kumari', '2014-07-25'::date, 'female', 'Ramesh Prasad', '+91 98765 43202', 'Gaya', 'Bodh Gaya', 'Mastipur', 'dropped_out', 'government', '11-14', 54000::numeric, NULL, 'verified', 'Admin Sharma', now() - interval '10 days', 'admitted', 'Govt. Girls High School Bodh Gaya', 'Class 6', (now() - interval '3 days')::date, 'Dropped out during migration to work with parents.'),
  ('Mohit Das', '2018-11-02'::date, 'male', 'Kishori Das', '+91 98765 43203', 'Muzaffarpur', 'Bochahan', 'Gopalpur', 'never_enrolled', 'government', '6-10', 48000::numeric, NULL, 'verified', 'Admin Verma', now() - interval '9 days', 'applied', NULL, NULL, NULL, 'Application submitted to nearby school.'),
  ('Sneha Kumari', '2012-01-19'::date, 'female', 'Dinesh Singh', '+91 98765 43204', 'Bhagalpur', 'Nathnagar', 'Kajwalichak', 'dropped_out', 'government', '11-14', 66000::numeric, NULL, 'verified', 'Admin Verma', now() - interval '8 days', 'documents_pending', NULL, NULL, NULL, 'Birth certificate needed before admission.'),
  ('Rohan Sharma', '2010-05-30'::date, 'male', 'Manoj Sharma', '+91 98765 43205', 'Darbhanga', 'Bahadurpur', 'Laheriasarai', 'never_enrolled', 'government', '11-14', 90000::numeric, 'Hearing impairment', 'verified', 'Admin Iyer', now() - interval '7 days', 'applied', NULL, NULL, NULL, 'Needs school with special education support.'),
  ('Anjali Devi', '2019-09-14'::date, 'female', 'Gopal Devi', '+91 98765 43206', 'Saran', 'Chapra', 'Revelganj', 'never_enrolled', 'government', '6-10', 36000::numeric, NULL, 'pending', NULL, NULL, 'not_started', NULL, NULL, NULL, NULL),
  ('Vikram Yadav', '2009-02-08'::date, 'male', 'Rajesh Yadav', '+91 98765 43207', 'Purnia', 'Kasba', 'Begumpur', 'dropped_out', 'government', '15-18', 60000::numeric, NULL, 'verified', 'Admin Iyer', now() - interval '6 days', 'enrolled', 'Govt. High School Kasba', 'Class 9', (now() - interval '2 days')::date, 'Re-enrolled after two years away from school.'),
  ('Kajal Kumari', '2017-06-21'::date, 'female', 'Sita Devi', '+91 98765 43208', 'Patna', 'Patna City', 'Gulbi Ghat', 'never_enrolled', 'government', '6-10', 84000::numeric, NULL, 'verified', 'Admin Sharma', now() - interval '5 days', 'admitted', 'Govt. Primary School Gulbi Ghat', 'Class 1', (now() - interval '1 day')::date, NULL),
  ('Imran Ali', '2015-12-11'::date, 'male', 'Naseem Ali', '+91 98765 43209', 'Gaya', 'Gaya Town', 'Aliganj', 'dropped_out', 'government', '6-10', 45000::numeric, NULL, 'pending', NULL, NULL, 'not_started', NULL, NULL, NULL, 'Family recently returned from Delhi.'),
  ('Rekha Kumari', '2011-08-17'::date, 'female', 'Bhola Mandal', '+91 98765 43210', 'Muzaffarpur', 'Motipur', 'Bara Jiwdhara', 'dropped_out', 'government', '11-14', 57000::numeric, NULL, 'verified', 'Admin Verma', now() - interval '4 days', 'applied', NULL, NULL, NULL, NULL),
  ('Sunil Paswan', '2008-04-03'::date, 'male', 'Chotelal Paswan', '+91 98765 43211', 'Bhagalpur', 'Sultanganj', 'Nathu Chak', 'dropped_out', 'government', '15-18', 63000::numeric, NULL, 'verified', 'Admin Iyer', now() - interval '4 days', 'documents_pending', NULL, NULL, NULL, 'Transfer certificate required from previous school.'),
  ('Nisha Kumari', '2013-10-27'::date, 'female', 'Ravi Mandal', '+91 98765 43212', 'Darbhanga', 'Biraul', 'Kumhrabari', 'never_enrolled', 'government', '11-14', 42000::numeric, NULL, 'verified', 'Admin Sharma', now() - interval '3 days', 'enrolled', 'Govt. Middle School Biraul', 'Class 5', (now() - interval '1 day')::date, 'Mother joined SHG, family committed to education.'),
  ('Arjun Thakur', '2016-02-15'::date, 'male', 'Dharmendra Thakur', '+91 98765 43213', 'Saran', 'Dighwara', 'Kundalpur', 'never_enrolled', 'government', '6-10', 75000::numeric, NULL, 'pending', NULL, NULL, 'not_started', NULL, NULL, NULL, NULL),
  ('Muskan Khatoon', '2012-09-09'::date, 'female', 'Sarfaraz Khatoon', '+91 98765 43214', 'Purnia', 'Dhamdaha', 'Bhargama', 'dropped_out', 'government', '11-14', 51000::numeric, NULL, 'verified', 'Admin Verma', now() - interval '3 days', 'admitted', 'Govt. Girls Middle School Dhamdaha', 'Class 6', (now() - interval '2 days')::date, NULL),
  ('Deepak Kumar', '2018-05-23'::date, 'male', 'Sushil Kumar', '+91 98765 43215', 'Muzaffarpur', 'Kanti', 'Madhubani', 'never_enrolled', 'government', '6-10', 39000::numeric, NULL, 'verified', 'Admin Iyer', now() - interval '2 days', 'applied', NULL, NULL, NULL, NULL),
  ('Jyoti Kumari', '2010-12-05'::date, 'female', 'Pramod Gupta', '+91 98765 43216', 'Patna', 'Digha', 'Digha Ghat', 'dropped_out', 'government', '11-14', 96000::numeric, NULL, 'verified', 'Admin Sharma', now() - interval '2 days', 'applied', NULL, NULL, NULL, 'Interested in cycling distance schools only.'),
  ('Sameer Raj', '2014-04-18'::date, 'male', 'Md. Idris', '+91 98765 43217', 'Gaya', 'Wazirganj', 'Bhadeya', 'never_enrolled', 'government', '11-14', 33000::numeric, NULL, 'pending', NULL, NULL, 'not_started', NULL, NULL, NULL, NULL),
  ('Pooja Devi', '2007-11-29'::date, 'female', 'Shivnath Mishra', '+91 98765 43218', 'Darbhanga', 'Keoti', 'Pipra', 'dropped_out', 'government', '15-18', 45000::numeric, NULL, 'verified', 'Admin Iyer', now() - interval '1 day', 'enrolled', 'Govt. +2 School Keoti', 'Class 10', (now() - interval '1 day')::date, 'Wants to complete secondary education.'),
  ('Rahul Kumar', '2017-08-08'::date, 'male', 'Vinod Kumar', '+91 98765 43219', 'Bhagalpur', 'Kahalgaon', 'Ghoga', 'never_enrolled', 'government', '6-10', 69000::numeric, NULL, 'verified', 'Admin Verma', now() - interval '1 day', 'documents_pending', NULL, NULL, NULL, NULL),
  ('Chandni Kumari', '2015-03-16'::date, 'female', 'Umesh Prasad', '+91 98765 43220', 'Saran', 'Marhaura', 'Sitalpur', 'never_enrolled', 'government', '6-10', 48000::numeric, NULL, 'pending', NULL, NULL, 'not_started', NULL, NULL, NULL, NULL),
  ('Aman Sharma', '2011-06-06'::date, 'male', 'Arun Sharma', '+91 98765 43221', 'Purnia', 'Banmankhi', 'Laudah', 'dropped_out', 'government', '11-14', 58000::numeric, NULL, 'verified', 'Admin Sharma', now() - interval '16 hours', 'applied', NULL, NULL, NULL, NULL),
  ('Shalini Kumari', '2013-01-24'::date, 'female', 'Nandlal Sah', '+91 98765 43222', 'Gaya', 'Tekari', 'Nanhu Bigha', 'never_enrolled', 'government', '11-14', 54000::numeric, NULL, 'verified', 'Admin Verma', now() - interval '10 hours', 'admitted', 'Govt. Middle School Tekari', 'Class 4', (now() - interval '6 hours')::date, NULL),
  ('Yash Kumar', '2016-10-20'::date, 'male', 'Ranjan Kumar', '+91 98765 43223', 'Patna', 'Maner', 'Baghi', 'never_enrolled', 'government', '6-10', 62000::numeric, NULL, 'pending', NULL, NULL, 'not_started', NULL, NULL, NULL, NULL),
  ('Gudiya Kumari', '2019-04-11'::date, 'female', 'Hariram Sahu', '+91 98765 43224', 'Darbhanga', 'Hanuman Nagar', 'Bhojpar', 'never_enrolled', 'government', '6-10', 30000::numeric, NULL, 'verified', 'Admin Iyer', now() - interval '4 hours', 'applied', NULL, NULL, NULL, NULL)
) AS seed (
  full_name, date_of_birth, gender, guardian_name, contact_phone,
  district, block, village, current_education_level, school_type_interest,
  age_group, family_income_annual, special_needs,
  verification_status, verified_by, verified_at,
  admission_status, admission_school, admission_class, admission_date, notes
)
WHERE NOT EXISTS (
  SELECT 1 FROM students
  WHERE students.full_name = seed.full_name AND students.contact_phone = seed.contact_phone
);
