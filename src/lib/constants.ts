export interface Student {
  id: string;
  registration_code: string;
  full_name: string;
  date_of_birth: string;
  gender: 'male' | 'female' | 'other';
  guardian_name: string;
  contact_phone: string;
  district: string;
  block: string | null;
  village: string | null;
  address: string | null;
  current_education_level: 'never_enrolled' | 'dropped_out' | 'migrated' | 'transferred';
  school_type_interest: 'government' | 'government_aided';
  age_group: '6-10' | '11-14' | '15-18';
  family_income_annual: number | null;
  special_needs: string | null;
  verification_status: 'pending' | 'verified' | 'rejected';
  verified_by: string | null;
  verified_at: string | null;
  admission_status: 'not_started' | 'documents_pending' | 'applied' | 'admitted' | 'enrolled';
  admission_school: string | null;
  admission_class: string | null;
  admission_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type NewStudent = Omit<
  Student,
  'id' | 'registration_code' | 'created_at' | 'updated_at' | 'verified_by' | 'verified_at' |
  'admission_school' | 'admission_class' | 'admission_date'
>;

export const DISTRICTS = [
  'Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga', 'Saran', 'Purnia',
] as const;

export const VERIFICATION_LABELS: Record<Student['verification_status'], string> = {
  pending: 'Pending Review',
  verified: 'Verified',
  rejected: 'Rejected',
};

export const ADMISSION_LABELS: Record<Student['admission_status'], string> = {
  not_started: 'Not Started',
  documents_pending: 'Documents Pending',
  applied: 'Applied',
  admitted: 'Admitted',
  enrolled: 'Enrolled',
};

export const ADMISSION_STEPS: Student['admission_status'][] = [
  'not_started',
  'documents_pending',
  'applied',
  'admitted',
  'enrolled',
];

export const EDUCATION_LEVEL_LABELS: Record<Student['current_education_level'], string> = {
  never_enrolled: 'Never Enrolled',
  dropped_out: 'Dropped Out',
  migrated: 'Migrated Family',
  transferred: 'Awaiting Transfer',
};

export const AGE_GROUP_LABELS: Record<Student['age_group'], string> = {
  '6-10': 'Primary (6-10 yrs)',
  '11-14': 'Upper Primary (11-14 yrs)',
  '15-18': 'Secondary (15-18 yrs)',
};

export function ageGroupFromDob(dob: string): Student['age_group'] {
  const age = Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
  if (age <= 10) return '6-10';
  if (age <= 14) return '11-14';
  return '15-18';
}

export function formatDate(value: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
