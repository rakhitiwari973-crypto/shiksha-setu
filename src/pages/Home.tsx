import {
  ShieldCheck,
  Route,
  BarChart3,
  UserPlus,
  Search,
  BookOpen,
  HeartHandshake,
  IndianRupee,
  ClipboardList,
  ArrowRight,
  Users,
  CheckCircle2,
  GraduationCap,
  Lock,
  FileDown,
  Bot,
} from 'lucide-react';
import { Card, StatCard, Badge } from '@/components/ui';
import { usePublicStats } from '@/lib/usePublicStats';
import type { PageId } from '@/components/Navbar';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Simple Registration',
    text: 'Anyone — a parent, teacher, or volunteer — can register an out-of-school child in under two minutes.',
  },
  {
    icon: ShieldCheck,
    title: 'Official Verification',
    text: 'Education officers review each case and confirm eligibility for government support schemes.',
  },
  {
    icon: Route,
    title: 'Admission Tracking',
    text: 'Follow every step from document collection to the child’s first day in a real classroom.',
  },
  {
    icon: BarChart3,
    title: 'District Transparency',
    text: 'Anonymous statistics show exactly where children remain out of school and where progress is happening.',
  },
];

const SUPPORT = [
  {
    icon: IndianRupee,
    title: 'Financial Support',
    text: 'Free tuition, textbooks, uniforms, and scholarships under the Samagra Shiksha Abhiyan.',
  },
  {
    icon: BookOpen,
    title: 'Right to Education',
    text: 'Guaranteed free and compulsory admission for children aged 6 to 14 under the RTE Act.',
  },
  {
    icon: HeartHandshake,
    title: 'Special Care',
    text: 'Inclusive education support, home-based schooling options, and aid for children with disabilities.',
  },
];

export default function Home({ onNavigate }: { onNavigate: (p: PageId) => void }) {
  const { stats, loading, error } = usePublicStats();

  const total = stats.reduce((a, r) => a + r.total, 0);
  const verified = stats.reduce((a, r) => a + r.verified, 0);
  const enrolled = stats.reduce((a, r) => a + r.enrolled, 0);
  const districts = stats.length;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 via-white to-white">
        <div aria-hidden className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100 opacity-70 blur-3xl" />
        <div aria-hidden className="absolute -left-32 top-40 h-72 w-72 rounded-full bg-sky-100 opacity-70 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-3xl">
            <Badge tone="blue">Government Education Support Platform</Badge>
            <h1 className="mt-4 text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Every Child
              <span className="block bg-gradient-to-r from-blue-600 to-sky-500 bg-clip-text text-transparent">
                Deserves Education
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
              Shiksha Setu — the “education bridge” — identifies children who are out of school
              and connects them with free government education. Register a child, get the case
              verified, and track the admission until the child is learning in a classroom.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => onNavigate('register')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              >
                <UserPlus className="h-4 w-4" />
                Register a Child
              </button>
              <button
                onClick={() => onNavigate('districts')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <Search className="h-4 w-4" />
                View District Statistics
              </button>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={<Users className="h-5 w-5" />} label="Children Registered" value={loading ? '…' : total} hint="Across all districts" />
            <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Verified Cases" value={loading ? '…' : verified} hint="Eligible for support" />
            <StatCard icon={<GraduationCap className="h-5 w-5" />} label="Enrolled in School" value={loading ? '…' : enrolled} hint="Attending classes" />
            <StatCard icon={<BarChart3 className="h-5 w-5" />} label="Districts Covered" value={loading ? '…' : districts} hint="Expanding every month" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">How Shiksha Setu Works</h2>
          <p className="mt-3 leading-relaxed text-slate-500">
            Four simple steps take a child from the street or the field to a school bench.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((b, i) => {
            const Icon = b.icon;
            return (
              <Card key={b.title} className="relative p-6 transition hover:shadow-md">
                <span className="absolute right-6 top-5 select-none text-4xl font-bold text-blue-100">
                  {i + 1}
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{b.text}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Government support */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Government Support We Connect Families With
            </h2>
            <p className="mt-3 leading-relaxed text-slate-500">
              All services are free of cost. No family ever pays to register or to enroll.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {SUPPORT.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.title} className="p-6 transition hover:shadow-md">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{s.text}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust + PDF + AI */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Children's Data Is Protected</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Personal details of registered children are visible only to signed-in education
              staff. The public sees anonymous district-level numbers — never names, photos, or
              contact information.
            </p>
          </Card>
          <Card className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <FileDown className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">PDF Reports</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              District statistics can be downloaded as a formatted PDF report for meetings and
              filings. Staff can also export case directories and individual child profiles.
            </p>
          </Card>
          <Card className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Bot className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">AI Guidance Assistant</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              A built-in assistant answers questions about the RTE Act, documents needed, and
              government schemes — in simple language, instantly, at any hour.
            </p>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-14 text-center sm:px-16">
          <div aria-hidden className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative text-3xl font-bold tracking-tight text-white">
            Know a child who cannot attend school?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl leading-relaxed text-blue-50">
            One registration can change a life. It takes less than two minutes and is completely
            free.
          </p>
          <button
            onClick={() => onNavigate('register')}
            className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
          >
            <UserPlus className="h-4 w-4" />
            Register a Child Now
          </button>
        </div>
      </section>
    </div>
  );
}
