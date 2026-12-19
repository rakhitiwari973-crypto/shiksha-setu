import { useState } from 'react';
import { UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  DISTRICTS,
  EDUCATION_LEVEL_LABELS,
  AGE_GROUP_LABELS,
  ageGroupFromDob,
  type Student,
} from '@/lib/constants';
import { Card, Field, PageHeader, inputClass, Badge } from '@/components/ui';

type Errors = Partial<Record<string, string>>;

const initialForm = {
  full_name: '',
  date_of_birth: '',
  gender: '' as Student['gender'] | '',
  guardian_name: '',
  contact_phone: '',
  district: '',
  block: '',
  village: '',
  address: '',
  current_education_level: '' as Student['current_education_level'] | '',
  school_type_interest: 'government' as Student['school_type_interest'],
  family_income_annual: '',
  special_needs: '',
  notes: '',
};

export default function Register({
  onRegistered,
  onNavigate,
}: {
  onRegistered: () => void;
  onNavigate: (p: 'home' | 'records') => void;
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ code: string } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const set = (key: keyof typeof initialForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  function validate(): boolean {
    const errs: Errors = {};
    if (form.full_name.trim().length < 3) errs.full_name = 'Please enter the child’s full name.';
    if (!form.date_of_birth) {
      errs.date_of_birth = 'Date of birth is required.';
    } else {
      const dob = new Date(form.date_of_birth);
      const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
      if (Number.isNaN(age) || dob.getFullYear() < 1990) errs.date_of_birth = 'Enter a valid date.';
      else if (age < 3 || age > 18) errs.date_of_birth = 'Child must be between 3 and 18 years old.';
    }
    if (!form.gender) errs.gender = 'Please select gender.';
    if (form.guardian_name.trim().length < 3) errs.guardian_name = 'Guardian name is required.';
    if (!/^[+0-9 ()-]{10,16}$/.test(form.contact_phone.trim()))
      errs.contact_phone = 'Enter a valid phone number (10-16 digits).';
    if (!form.district) errs.district = 'Please select a district.';
    if (!form.current_education_level) errs.current_education_level = 'Please select an option.';
    const income = Number(form.family_income_annual);
    if (form.family_income_annual && (Number.isNaN(income) || income < 0))
      errs.family_income_annual = 'Enter a valid annual income.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setSubmitting(true);
    // Generated client-side: anonymous visitors have insert-only permission,
    // so a .select() read-back after insert would fail the RLS/grant check.
    // Codes must be unique; retry with a fresh code on a rare duplicate.
    let error: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const registrationCode = `SS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const { error: err } = await supabase.from('students').insert({
        full_name: form.full_name.trim(),
        date_of_birth: form.date_of_birth,
        gender: form.gender,
        guardian_name: form.guardian_name.trim(),
        contact_phone: form.contact_phone.trim(),
        district: form.district,
        block: form.block.trim() || null,
        village: form.village.trim() || null,
        address: form.address.trim() || null,
        current_education_level: form.current_education_level,
        school_type_interest: form.school_type_interest,
        age_group: ageGroupFromDob(form.date_of_birth),
        family_income_annual: form.family_income_annual ? Number(form.family_income_annual) : null,
        special_needs: form.special_needs.trim() || null,
        notes: form.notes.trim() || null,
        registration_code: registrationCode,
      });
      error = err;
      if (!err) {
        setSubmitting(false);
        setResult({ code: registrationCode });
        setForm(initialForm);
        onRegistered();
        return;
      }
      // Retry only on a duplicate registration code; surface other errors.
      if (!err.message.includes('duplicate key')) break;
    }

    setSubmitting(false);
    if (error) {
      setServerError('Registration could not be saved. Please check your connection and try again.');
      return;
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-xl">
        <Card className="p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Registration Submitted</h1>
          <p className="mt-2 text-slate-500 leading-relaxed">
            Thank you for registering the child. Our education team will contact the guardian
            within 3 working days to begin verification.
          </p>
          <div className="mt-6 rounded-2xl bg-blue-50 border border-blue-100 p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-blue-700">
              Registration Code
            </p>
            <p className="mt-1 text-3xl font-bold tracking-wide text-blue-800">{result.code}</p>
            <p className="mt-2 text-xs text-blue-600">
              Save this code — it can be used to look up the child’s records later.
            </p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Demonstration platform: this registration is stored as fictional demo data.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => setResult(null)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4" />
              Register Another Child
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
            >
              Back to Home
            </button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Register a Student"
        subtitle="Register an out-of-school child for free government education support. All fields marked with an asterisk are required."
      >
        <Badge tone="amber">Demo data — nothing here is a real child's record</Badge>
      </PageHeader>

      {serverError && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <Card className="p-6 sm:p-8 space-y-8">
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-blue-700">
              Child’s Details
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="Full Name" required error={errors.full_name}>
                <input className={inputClass} value={form.full_name} onChange={set('full_name')} placeholder="e.g. Aarav Kumar" />
              </Field>
              <Field label="Date of Birth" required hint="Children aged 3 to 18 are eligible" error={errors.date_of_birth}>
                <input type="date" className={inputClass} value={form.date_of_birth} onChange={set('date_of_birth')} max={new Date().toISOString().split('T')[0]} />
              </Field>
              <Field label="Gender" required error={errors.gender}>
                <select className={inputClass} value={form.gender} onChange={set('gender')}>
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </Field>
              <Field label="Current Education Status" required error={errors.current_education_level}>
                <select className={inputClass} value={form.current_education_level} onChange={set('current_education_level')}>
                  <option value="">Select status</option>
                  {Object.entries(EDUCATION_LEVEL_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Special Needs" hint="Optional — e.g. disability, medical condition">
                <input className={inputClass} value={form.special_needs} onChange={set('special_needs')} placeholder="None" />
              </Field>
              <Field label="Preferred School Type" required>
                <select className={inputClass} value={form.school_type_interest} onChange={set('school_type_interest')}>
                  <option value="government">Government School</option>
                  <option value="government_aided">Government-Aided School</option>
                </select>
              </Field>
            </div>
            {form.date_of_birth && !errors.date_of_birth && (
              <p className="mt-3 text-xs font-medium text-blue-700">
                Age group: {AGE_GROUP_LABELS[ageGroupFromDob(form.date_of_birth)]}
              </p>
            )}
          </section>

          <section className="border-t border-slate-100 pt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-blue-700">
              Guardian’s Details
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="Guardian’s Full Name" required error={errors.guardian_name}>
                <input className={inputClass} value={form.guardian_name} onChange={set('guardian_name')} placeholder="e.g. Suresh Kumar" />
              </Field>
              <Field label="Contact Phone" required error={errors.contact_phone}>
                <input className={inputClass} value={form.contact_phone} onChange={set('contact_phone')} placeholder="+91 98765 43210" />
              </Field>
            </div>
          </section>

          <section className="border-t border-slate-100 pt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-blue-700">
              Home Location
            </h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="District" required error={errors.district}>
                <select className={inputClass} value={form.district} onChange={set('district')}>
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </Field>
              <Field label="Block">
                <input className={inputClass} value={form.block} onChange={set('block')} placeholder="e.g. Danapur" />
              </Field>
              <Field label="Village / Locality">
                <input className={inputClass} value={form.village} onChange={set('village')} placeholder="e.g. Khagaul" />
              </Field>
              <Field label="Full Address">
                <input className={inputClass} value={form.address} onChange={set('address')} placeholder="House, street, landmark" />
              </Field>
              <Field label="Annual Family Income" hint="Optional — helps prioritise support" error={errors.family_income_annual}>
                <input type="number" min="0" className={inputClass} value={form.family_income_annual} onChange={set('family_income_annual')} placeholder="e.g. 60000" />
              </Field>
            </div>
          </section>

          <section className="border-t border-slate-100 pt-8">
            <Field label="Additional Notes" hint="Optional — anything the verification team should know">
              <textarea rows={3} className={inputClass} value={form.notes} onChange={set('notes')} placeholder="e.g. Family migrates seasonally for work" />
            </Field>
          </section>

          <div className="border-t border-slate-100 pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Submitting…
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Submit Registration
                </>
              )}
            </button>
            <p className="mt-3 text-center text-xs text-slate-400">
              By submitting, you confirm the information is true to the best of your knowledge.
            </p>
          </div>
        </Card>
      </form>
    </div>
  );
}
