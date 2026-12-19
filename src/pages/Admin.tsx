import {
  Users,
  ShieldCheck,
  ShieldAlert,
  GraduationCap,
  FileText,
  BookOpenCheck,
  ClipboardList,
  Route,
  BarChart3,
  Bot,
  UserPlus,
  TrendingUp,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Card, StatCard, PageHeader, VerificationBadge, AdmissionBadge } from '@/components/ui';
import {
  ADMISSION_STEPS,
  ADMISSION_LABELS,
  EDUCATION_LEVEL_LABELS,
  AGE_GROUP_LABELS,
  formatDate,
  type Student,
} from '@/lib/constants';
import type { PageId } from '@/components/Navbar';

export default function Admin({
  students,
  loading,
  onNavigate,
}: {
  students: Student[];
  loading: boolean;
  onNavigate: (p: PageId) => void;
}) {
  const total = students.length;
  const pending = students.filter((s) => s.verification_status === 'pending').length;
  const rejected = students.filter((s) => s.verification_status === 'rejected').length;
  const verified = students.filter((s) => s.verification_status === 'verified').length;
  const enrolled = students.filter((s) => s.admission_status === 'enrolled').length;
  const inPipeline = verified - enrolled;
  const successRate = verified > 0 ? Math.round((enrolled / verified) * 100) : 0;

  const byAdmission = ADMISSION_STEPS.map((step) => ({
    step,
    count: students.filter((s) => s.admission_status === step).length,
  }));
  const maxPipeline = Math.max(...byAdmission.map((b) => b.count), 1);

  const byAge = (['6-10', '11-14', '15-18'] as const).map((group) => ({
    group,
    count: students.filter((s) => s.age_group === group).length,
  }));
  const maxAge = Math.max(...byAge.map((b) => b.count), 1);

  const byLevel = (Object.keys(EDUCATION_LEVEL_LABELS) as Student['current_education_level'][]).map(
    (level) => ({
      level,
      count: students.filter((s) => s.current_education_level === level).length,
    })
  );
  const maxLevel = Math.max(...byLevel.map((b) => b.count), 1);

  const urgent = students
    .filter((s) => s.verification_status === 'verified' && s.admission_status !== 'enrolled')
    .slice(0, 5);

  const recent = students.slice(0, 6);

  const quickActions: { label: string; icon: typeof Users; page: PageId; hint: string }[] = [
    { label: 'Register Student', icon: UserPlus, page: 'register', hint: 'Add a new child' },
    { label: 'Verification Queue', icon: ShieldCheck, page: 'verify', hint: `${pending} awaiting review` },
    { label: 'Admission Tracking', icon: Route, page: 'admissions', hint: `${inPipeline} in progress` },
    { label: 'District Statistics', icon: BarChart3, page: 'districts', hint: 'Compare districts' },
    { label: 'Student Records', icon: ClipboardList, page: 'records', hint: 'Search all children' },
    { label: 'AI Assistant', icon: Bot, page: 'assistant', hint: 'Ask about schemes' },
  ];

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Demo data. A live overview of the program: registrations, verification progress, admissions pipeline, and the children who need attention next."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Users className="h-5 w-5" />} label="Total Registered" value={total} hint="All districts" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Pending Verification" value={pending} hint="Needs review now" />
        <StatCard icon={<BookOpenCheck className="h-5 w-5" />} label="Enrolled in School" value={enrolled} hint={`${successRate}% of verified`} />
        <StatCard icon={<TrendingUp className="h-5 w-5" />} label="In Admission Pipeline" value={inPipeline} hint="Verified, not yet enrolled" />
      </div>

      {/* Quick actions */}
      <div className="mt-10">
        <h2 className="text-lg font-bold text-slate-900">Quick Actions</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button key={a.label} onClick={() => onNavigate(a.page)} className="text-left">
                <Card className="p-5 transition hover:shadow-md hover:border-blue-200 group">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{a.label}</p>
                      <p className="text-xs text-slate-400">{a.hint}</p>
                    </div>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pipeline */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Route className="h-5 w-5 text-blue-600" />
            Admission Pipeline
          </h2>
          <p className="mt-1 text-sm text-slate-500">Where every registered child stands today.</p>
          <div className="mt-6 space-y-4">
            {byAdmission.map((b) => (
              <div key={b.step}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{ADMISSION_LABELS[b.step]}</span>
                  <span className="font-semibold text-slate-900">{b.count}</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100">
                  <div
                    className="h-2.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
                    style={{ width: `${(b.count / maxPipeline) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Users className="h-5 w-5 text-blue-600" />
            Children by Age Group
          </h2>
          <p className="mt-1 text-sm text-slate-500">Primary, upper primary, and secondary levels.</p>
          <div className="mt-6 space-y-4">
            {byAge.map((b) => (
              <div key={b.group}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{AGE_GROUP_LABELS[b.group]}</span>
                  <span className="font-semibold text-slate-900">{b.count}</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100">
                  <div
                    className="h-2.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-400 transition-all duration-500"
                    style={{ width: `${(b.count / maxAge) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-slate-400" />
              Education background
            </h3>
            <div className="mt-3 space-y-2.5">
              {byLevel.map((b) => (
                <div key={b.level} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{EDUCATION_LEVEL_LABELS[b.level]}</span>
                  <span className="font-semibold text-slate-900">{b.count}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Needs attention */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Needs Attention</h2>
          <button
            onClick={() => onNavigate('admissions')}
            className="text-sm font-semibold text-blue-700 hover:text-blue-800"
          >
            Open admission tracking →
          </button>
        </div>
        <Card className="mt-4 divide-y divide-slate-100">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading…</p>
          ) : urgent.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">Nothing pending — every verified child is enrolled.</p>
          ) : (
            urgent.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
                <div>
                  <p className="font-semibold text-slate-900">{s.full_name}</p>
                  <p className="text-xs text-slate-400">
                    {s.district} · {s.registration_code}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <AdmissionBadge status={s.admission_status} />
                  <VerificationBadge status={s.verification_status} />
                </div>
              </div>
            ))
          )}
        </Card>
      </div>

      {/* Recent registrations */}
      <div className="mt-10">
        <h2 className="text-lg font-bold text-slate-900">Recent Registrations</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((s) => (
            <Card key={s.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{s.full_name}</p>
                  <p className="text-xs text-slate-400">{formatDate(s.created_at)}</p>
                </div>
                <VerificationBadge status={s.verification_status} />
              </div>
              <p className="mt-2 text-sm text-slate-500">{s.district} District</p>
              <div className="mt-3"><AdmissionBadge status={s.admission_status} /></div>
            </Card>
          ))}
        </div>
      </div>

      {/* Verification summary */}
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Approved" value={verified} hint="Eligible for support" />
        <StatCard icon={<Clock className="h-5 w-5" />} label="Awaiting Review" value={pending} hint="In verification queue" />
        <StatCard icon={<ShieldAlert className="h-5 w-5" />} label="Rejected" value={rejected} hint="Did not meet criteria" />
      </div>

      <div className="mt-10 flex items-center gap-3 rounded-2xl bg-emerald-50 border border-emerald-100 p-5">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
        <p className="text-sm text-emerald-800 leading-relaxed">
          {pending > 0
            ? `${pending} registration${pending === 1 ? '' : 's'} still need verification before the family can receive government support.`
            : 'The verification queue is clear. New registrations will appear here automatically.'}
        </p>
      </div>
    </div>
  );
}
