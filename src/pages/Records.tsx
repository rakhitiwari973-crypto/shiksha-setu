import { useMemo, useState } from 'react';
import {
  Search,
  Users,
  ShieldCheck,
  GraduationCap,
  X,
  FileDown,
  LoaderCircle,
} from 'lucide-react';
import { generateStudentListReport, generateStudentProfile } from '@/lib/pdf';
import {
  Card,
  Spinner,
  EmptyState,
  PageHeader,
  Badge,
  VerificationBadge,
  AdmissionBadge,
  StatCard,
  inputClass,
} from '@/components/ui';
import {
  DISTRICTS,
  EDUCATION_LEVEL_LABELS,
  formatDate,
  type Student,
} from '@/lib/constants';

type SortKey = 'recent' | 'name' | 'district';

export default function Records({
  students,
  loading,
  error,
}: {
  students: Student[];
  loading: boolean;
  error: string | null;
}) {
  const [query, setQuery] = useState('');
  const [district, setDistrict] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState<SortKey>('recent');
  const [selected, setSelected] = useState<Student | null>(null);
  const [downloading, setDownloading] = useState(false);

  function downloadList() {
    setDownloading(true);
    try {
      generateStudentListReport(filtered, `${filtered.length} student case${filtered.length === 1 ? '' : 's'}`);
    } finally {
      setDownloading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = students.filter((s) => {
      const matchesQuery =
        !q ||
        s.full_name.toLowerCase().includes(q) ||
        s.registration_code.toLowerCase().includes(q) ||
        s.guardian_name.toLowerCase().includes(q) ||
        (s.village ?? '').toLowerCase().includes(q);
      const matchesDistrict = district === 'all' || s.district === district;
      const matchesStatus =
        status === 'all' ||
        (status === 'verified' && s.verification_status === 'verified') ||
        (status === 'pending' && s.verification_status === 'pending') ||
        (status === 'enrolled' && s.admission_status === 'enrolled') ||
        (status === 'waiting' &&
          s.verification_status === 'verified' &&
          s.admission_status !== 'enrolled');
      return matchesQuery && matchesDistrict && matchesStatus;
    });
    if (sort === 'name') list = [...list].sort((a, b) => a.full_name.localeCompare(b.full_name));
    if (sort === 'district') list = [...list].sort((a, b) => a.district.localeCompare(b.district) || a.full_name.localeCompare(b.full_name));
    return list;
  }, [students, query, district, status, sort]);

  const verifiedCount = students.filter((s) => s.verification_status === 'verified').length;
  const enrolledCount = students.filter((s) => s.admission_status === 'enrolled').length;

  const hasFilters = query || district !== 'all' || status !== 'all';

  return (
    <div>
      <PageHeader
        title="Student Records"
        subtitle="Demo data. Confidential: visible only to signed-in education staff. Search and browse every child registered on the platform, and export the list or a single profile as a PDF."
      >
        <button
          onClick={downloadList}
          disabled={downloading || filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
        >
          {downloading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
          Export List to PDF
        </button>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Users className="h-5 w-5" />} label="Total Records" value={students.length} />
        <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Verified" value={verifiedCount} />
        <StatCard icon={<GraduationCap className="h-5 w-5" />} label="Enrolled" value={enrolledCount} />
      </div>

      <Card className="mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className={`${inputClass} pl-9`}
              placeholder="Search name, code, guardian, or village…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <select className={inputClass} value={district} onChange={(e) => setDistrict(e.target.value)} aria-label="Filter by district">
            <option value="all">All Districts</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="all">All Statuses</option>
            <option value="verified">Verified</option>
            <option value="pending">Pending Verification</option>
            <option value="enrolled">Enrolled</option>
            <option value="waiting">Verified, Awaiting Admission</option>
          </select>
          <select className={inputClass} value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort records">
            <option value="recent">Newest First</option>
            <option value="name">Name (A-Z)</option>
            <option value="district">District (A-Z)</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <Spinner label="Loading student records…" />
      ) : error ? (
        <Card className="p-8 text-center text-sm text-red-600">{error}</Card>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title={hasFilters ? 'No records match your filters' : 'No records yet'}
            hint={hasFilters ? 'Try clearing the search or choosing different filters.' : 'Register a student to create the first record.'}
          />
        </Card>
      ) : (
        <>
          {/* Desktop table */}
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-5 py-3.5">Code</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Education Status</th>
                    <th className="px-5 py-3.5">Verification</th>
                    <th className="px-5 py-3.5">Admission</th>
                    <th className="px-5 py-3.5">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => setSelected(s)}
                      className="cursor-pointer transition hover:bg-blue-50/50"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">{s.full_name}</p>
                        <p className="text-xs text-slate-400">Guardian: {s.guardian_name}</p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{s.registration_code}</td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {s.village ? `${s.village}, ` : ''}{s.district}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{EDUCATION_LEVEL_LABELS[s.current_education_level]}</td>
                      <td className="px-5 py-3.5"><VerificationBadge status={s.verification_status} /></td>
                      <td className="px-5 py-3.5"><AdmissionBadge status={s.admission_status} /></td>
                      <td className="px-5 py-3.5 text-slate-500">{formatDate(s.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile cards */}
          <div className="grid gap-4 md:hidden">
            {filtered.map((s) => (
              <Card key={s.id} className="p-5" >
                <button className="w-full text-left" onClick={() => setSelected(s)}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{s.full_name}</p>
                      <p className="mt-0.5 font-mono text-xs text-slate-400">{s.registration_code}</p>
                    </div>
                    <VerificationBadge status={s.verification_status} />
                  </div>
                  <p className="mt-2.5 text-sm text-slate-500">
                    {s.village ? `${s.village}, ` : ''}{s.district} · Age group {s.age_group}
                  </p>
                  <div className="mt-3"><AdmissionBadge status={s.admission_status} /></div>
                </button>
              </Card>
            ))}
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Showing {filtered.length} of {students.length} records
          </p>
        </>
      )}

      {selected && <StudentDetail student={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function StudentDetail({ student, onClose }: { student: Student; onClose: () => void }) {
  const rows: [string, string][] = [
    ['Registration Code', student.registration_code],
    ['Date of Birth', formatDate(student.date_of_birth)],
    ['Gender', student.gender.charAt(0).toUpperCase() + student.gender.slice(1)],
    ['Guardian', student.guardian_name],
    ['Contact', student.contact_phone],
    ['District', student.district],
    ['Block', student.block ?? '—'],
    ['Village / Locality', student.village ?? '—'],
    ['Address', student.address ?? '—'],
    ['Education Status', EDUCATION_LEVEL_LABELS[student.current_education_level]],
    ['Preferred School Type', student.school_type_interest === 'government' ? 'Government School' : 'Government-Aided School'],
    ['Annual Family Income', student.family_income_annual != null ? `₹${student.family_income_annual.toLocaleString('en-IN')}` : '—'],
    ['Special Needs', student.special_needs ?? 'None'],
    ['Verified By', student.verified_by ?? '—'],
    ['Verified On', student.verified_at ? formatDate(student.verified_at) : '—'],
    ['Admission School', student.admission_school ?? '—'],
    ['Admission Class', student.admission_class ?? '—'],
    ['Admission Date', student.admission_date ? formatDate(student.admission_date) : '—'],
    ['Registered On', formatDate(student.created_at)],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{student.full_name}</h2>
            <p className="mt-0.5 font-mono text-xs text-slate-400">{student.registration_code}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <VerificationBadge status={student.verification_status} />
              <AdmissionBadge status={student.admission_status} />
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-6">
          <button
            onClick={() => generateStudentProfile(student)}
            className="mb-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <FileDown className="h-4 w-4" />
            Download Profile PDF
          </button>
          {student.notes && (
            <div className="mb-6 rounded-2xl bg-blue-50 border border-blue-100 p-4 text-sm leading-relaxed text-blue-900">
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 mb-1">Notes</p>
              {student.notes}
            </div>
          )}
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-800 break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
