import { useState } from 'react';
import {
  Route,
  ChevronRight,
  Building2,
  CalendarDays,
  Save,
  X,
  LoaderCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  Card,
  Spinner,
  EmptyState,
  PageHeader,
  AdmissionBadge,
  VerificationBadge,
  Badge,
  inputClass,
  StatCard,
} from '@/components/ui';
import {
  ADMISSION_STEPS,
  ADMISSION_LABELS,
  formatDate,
  type Student,
} from '@/lib/constants';

export default function Admissions({
  students,
  loading,
  refresh,
}: {
  students: Student[];
  loading: boolean;
  refresh: () => void;
}) {
  const [editing, setEditing] = useState<Student | null>(null);
  const [school, setSchool] = useState('');
  const [classGrade, setClassGrade] = useState('');
  const [admissionDate, setAdmissionDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const active = students.filter(
    (s) => s.verification_status === 'verified' && s.admission_status !== 'enrolled'
  );
  const enrolled = students.filter((s) => s.admission_status === 'enrolled');

  const byStep = ADMISSION_STEPS.map((step) => ({
    step,
    list: active.filter((s) => s.admission_status === step),
  }));

  function openEditor(s: Student) {
    setEditing(s);
    setSaveError(null);
    setSchool(s.admission_school ?? '');
    setClassGrade(s.admission_class ?? guessClass(s.age_group));
    setAdmissionDate(s.admission_date ?? new Date().toISOString().split('T')[0]);
  }

  async function save() {
    if (!editing) return;
    setSaving(true);
    setSaveError(null);
    const isEnrolled = editing.admission_status === 'admitted';
    const { error } = await supabase
      .from('students')
      .update({
        admission_status: isEnrolled ? 'enrolled' : 'applied',
        admission_school: school.trim() || null,
        admission_class: classGrade.trim() || null,
        admission_date: admissionDate || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', editing.id);
    setSaving(false);
    if (error) {
      setSaveError('Could not save the admission update. Please try again.');
      return;
    }
    setEditing(null);
    refresh();
  }

  async function advance(s: Student) {
    const idx = ADMISSION_STEPS.indexOf(s.admission_status);
    const next = ADMISSION_STEPS[Math.min(idx + 1, ADMISSION_STEPS.length - 1)];
    const { error } = await supabase
      .from('students')
      .update({ admission_status: next, updated_at: new Date().toISOString() })
      .eq('id', s.id);
    if (error) {
      setSaveError('Could not update the admission stage. Please try again.');
      return;
    }
    refresh();
  }

  return (
    <div>
      <PageHeader
        title="Admission Tracking"
        subtitle="Demo data. Move every verified child through the admission journey: documents, application, admission, and finally enrollment in school."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Route className="h-5 w-5" />} label="In Pipeline" value={active.length} hint="Verified, not yet enrolled" />
        <StatCard icon={<Building2 className="h-5 w-5" />} label="Enrolled" value={enrolled.length} hint="Attending school" />
        <StatCard
          icon={<CalendarDays className="h-5 w-5" />}
          label="Enrollment Rate"
          value={`${students.length > 0 ? Math.round((enrolled.length / students.length) * 100) : 0}%`}
          hint="Of all registrations"
        />
      </div>

      {saveError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {saveError}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading admission pipeline…" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-5 md:grid-cols-2 sm:grid-cols-1">
          {byStep.map(({ step, list }, i) => (
            <div key={step} className="flex flex-col">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                  {i + 1}
                </span>
                <h2 className="text-sm font-bold text-slate-900">{ADMISSION_LABELS[step]}</h2>
                <span className="ml-auto text-xs font-semibold text-slate-400">{list.length}</span>
              </div>
              <div className="flex-1 space-y-3 rounded-2xl bg-slate-50 border border-slate-200 p-3">
                {list.length === 0 ? (
                  <p className="px-2 py-6 text-center text-xs text-slate-400">No children at this stage</p>
                ) : (
                  list.map((s) => (
                    <div key={s.id} className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-sm">
                      <p className="font-semibold text-sm text-slate-900">{s.full_name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {s.district} · Age group {s.age_group}
                      </p>
                      {s.admission_school && (
                        <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
                          <Building2 className="h-3 w-3" /> {s.admission_school}
                        </p>
                      )}
                      {step !== 'enrolled' && (
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => advance(s)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                          >
                            Advance <ChevronRight className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => openEditor(s)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700"
                          >
                            Details
                          </button>
                        </div>
                      )}
                      {step === 'enrolled' && s.admission_date && (
                        <p className="mt-2 text-xs text-emerald-600 font-medium">
                          Enrolled {formatDate(s.admission_date)}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="mt-12 text-lg font-bold text-slate-900">Enrolled Children</h2>
      <Card className="mt-4 divide-y divide-slate-100">
        {enrolled.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No enrollments yet.</p>
        ) : (
          enrolled.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
              <div>
                <p className="font-semibold text-slate-900">{s.full_name}</p>
                <p className="text-xs text-slate-400">
                  {s.admission_school ?? 'School not recorded'}
                  {s.admission_class ? ` · ${s.admission_class}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {s.admission_date && (
                  <Badge tone="green">
                    <CalendarDays className="h-3 w-3" />
                    {formatDate(s.admission_date)}
                  </Badge>
                )}
                <VerificationBadge status={s.verification_status} />
              </div>
            </div>
          ))
        )}
      </Card>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-6"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Admission Details</h2>
                <p className="text-sm text-slate-500">{editing.full_name} · {editing.district}</p>
              </div>
              <button
                onClick={() => setEditing(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-5 px-6 py-6">
              <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-sm text-blue-900">
                Current stage: <strong>{ADMISSION_LABELS[editing.admission_status]}</strong>.
                Saving with a school name moves the child to “Applied”; once marked admitted and
                saved again, the child becomes “Enrolled”.
              </div>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">School Name</span>
                <input
                  className={`${inputClass} mt-1.5`}
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="e.g. Govt. Middle School Khagaul"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Class</span>
                  <select className={`${inputClass} mt-1.5`} value={classGrade} onChange={(e) => setClassGrade(e.target.value)}>
                    {['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Admission Date</span>
                  <input
                    type="date"
                    className={`${inputClass} mt-1.5`}
                    value={admissionDate}
                    onChange={(e) => setAdmissionDate(e.target.value)}
                  />
                </label>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <AdmissionBadge status={editing.admission_status} />
                <span className="text-slate-400">→</span>
                <Badge tone={editing.admission_status === 'admitted' ? 'green' : 'blue'}>
                  {editing.admission_status === 'admitted' ? 'Enrolled' : 'Applied'}
                </Badge>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Admission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function guessClass(ageGroup: Student['age_group']): string {
  switch (ageGroup) {
    case '6-10':
      return 'Class 2';
    case '11-14':
      return 'Class 6';
    default:
      return 'Class 9';
  }
}
