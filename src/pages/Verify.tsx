import { useState } from 'react';
import { ShieldCheck, Search, CheckCircle2, XCircle, X, ShieldAlert } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  Card,
  Spinner,
  EmptyState,
  PageHeader,
  Badge,
  inputClass,
  StatCard,
} from '@/components/ui';
import {
  EDUCATION_LEVEL_LABELS,
  formatDate,
  type Student,
} from '@/lib/constants';

export default function Verify({
  students,
  loading,
  refresh,
}: {
  students: Student[];
  loading: boolean;
  refresh: () => void;
}) {
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const pending = students.filter((s) => s.verification_status === 'pending');
  const decided = students.filter((s) => s.verification_status !== 'pending');

  const q = query.trim().toLowerCase();
  const filteredPending = q
    ? pending.filter(
        (s) =>
          s.full_name.toLowerCase().includes(q) ||
          s.registration_code.toLowerCase().includes(q) ||
          s.guardian_name.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q)
      )
    : pending;

  async function decide(student: Student, status: 'verified' | 'rejected') {
    setBusyId(student.id);
    setActionError(null);
    const { error } = await supabase
      .from('students')
      .update({
        verification_status: status,
        verified_by: 'Admin Sharma',
        verified_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', student.id);
    setBusyId(null);
    if (error) {
      setActionError('The decision could not be saved. Please try again.');
      return;
    }
    refresh();
  }

  return (
    <div>
      <PageHeader
        title="Verification System"
        subtitle="Demo data. Review each registration before government support is granted. Confirm the child's details are genuine and complete, then approve or reject the case."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<ShieldAlert className="h-5 w-5" />} label="Awaiting Review" value={pending.length} />
        <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Approved Cases" value={students.filter((s) => s.verification_status === 'verified').length} />
        <StatCard icon={<XCircle className="h-5 w-5" />} label="Rejected Cases" value={students.filter((s) => s.verification_status === 'rejected').length} />
      </div>

      {actionError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {actionError}
        </div>
      )}

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className={`${inputClass} pl-9`}
            placeholder="Search pending cases…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading verification queue…" />
      ) : (
        <>
          <h2 className="text-lg font-bold text-slate-900">
            Pending Cases
            <span className="ml-2 text-sm font-medium text-slate-400">{filteredPending.length} case{filteredPending.length === 1 ? '' : 's'}</span>
          </h2>

          {filteredPending.length === 0 ? (
            <Card className="mt-4">
              <EmptyState
                icon={<ShieldCheck className="h-5 w-5" />}
                title="The queue is clear"
                hint="New registrations will appear here for review as families submit them."
              />
            </Card>
          ) : (
            <div className="mt-4 grid gap-5 lg:grid-cols-2">
              {filteredPending.map((s) => (
                <Card key={s.id} className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold text-slate-900">{s.full_name}</p>
                      <p className="mt-0.5 font-mono text-xs text-slate-400">{s.registration_code}</p>
                    </div>
                    <Badge tone="amber">Pending</Badge>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    <Info label="Age Group" value={s.age_group} />
                    <Info label="Gender" value={s.gender.charAt(0).toUpperCase() + s.gender.slice(1)} />
                    <Info label="Guardian" value={s.guardian_name} />
                    <Info label="Contact" value={s.contact_phone} />
                    <Info label="Location" value={`${s.village ? s.village + ', ' : ''}${s.district}`} />
                    <Info label="Education Status" value={EDUCATION_LEVEL_LABELS[s.current_education_level]} />
                    <Info
                      label="Family Income"
                      value={s.family_income_annual != null ? `₹${s.family_income_annual.toLocaleString('en-IN')}/yr` : 'Not provided'}
                    />
                    <Info label="Registered" value={formatDate(s.created_at)} />
                  </dl>

                  {s.special_needs && (
                    <p className="mt-3 rounded-lg bg-amber-50 border border-amber-100 px-3 py-2 text-xs text-amber-800">
                      Special needs: {s.special_needs}
                    </p>
                  )}
                  {s.notes && (
                    <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                      {s.notes}
                    </p>
                  )}

                  <div className="mt-5 flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={() => decide(s, 'verified')}
                      disabled={busyId === s.id}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => decide(s, 'rejected')}
                      disabled={busyId === s.id}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <h2 className="mt-12 text-lg font-bold text-slate-900">Recently Processed</h2>
          <Card className="mt-4 divide-y divide-slate-100">
            {decided.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No decisions recorded yet.</p>
            ) : (
              decided.slice(0, 8).map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
                  <div>
                    <p className="font-semibold text-slate-900">{s.full_name}</p>
                    <p className="text-xs text-slate-400">
                      {s.verification_status === 'verified'
                        ? `Approved by ${s.verified_by ?? 'admin'} on ${formatDate(s.verified_at)}`
                        : 'Case rejected'}
                    </p>
                  </div>
                  <Badge tone={s.verification_status === 'verified' ? 'green' : 'red'}>
                    {s.verification_status === 'verified' ? 'Verified' : 'Rejected'}
                  </Badge>
                </div>
              ))
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}
