import { useMemo, useState } from 'react';
import { BarChart3, MapPin, GraduationCap, ShieldCheck, Users, FileDown, LoaderCircle } from 'lucide-react';
import { Card, Spinner, EmptyState, PageHeader, Badge, StatCard } from '@/components/ui';
import { usePublicStats, type PublicStatRow } from '@/lib/usePublicStats';
import { generateDistrictReport } from '@/lib/pdf';

export default function Districts() {
  const { stats, loading, error } = usePublicStats();
  const [selected, setSelected] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const sorted = useMemo(() => [...stats].sort((a, b) => b.total - a.total), [stats]);
  const maxTotal = Math.max(...stats.map((r) => r.total), 1);

  const totals = useMemo(
    () =>
      stats.reduce(
        (acc, r) => ({
          total: acc.total + r.total,
          verified: acc.verified + r.verified,
          pending: acc.pending + r.pending,
          enrolled: acc.enrolled + r.enrolled,
        }),
        { total: 0, verified: 0, pending: 0, enrolled: 0 }
      ),
    [stats]
  );

  const successRate = (r: PublicStatRow) =>
    r.verified > 0 ? Math.round((r.enrolled / r.verified) * 100) : 0;

  const detail = selected ? stats.find((r) => r.district === selected) : null;

  function downloadPdf() {
    setDownloading(true);
    try {
      generateDistrictReport(stats, `All districts (${sorted.length} districts)`);
    } finally {
      setDownloading(false);
    }
  }

  if (loading) return <Spinner label="Loading district statistics…" />;

  if (error || stats.length === 0)
    return (
      <Card>
        <EmptyState
          icon={<BarChart3 className="h-5 w-5" />}
          title={error ? 'Could not load statistics' : 'No data yet'}
          hint={error ?? 'Statistics appear once students are registered.'}
        />
      </Card>
    );

  return (
    <div>
      <PageHeader
        title="District-wise Statistics"
        subtitle="Anonymous, aggregate numbers only — no child's personal information appears on this public page. Which districts have the most out-of-school children, and where are admissions succeeding?"
      >
        <button
          onClick={downloadPdf}
          disabled={downloading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
        >
          {downloading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <FileDown className="h-4 w-4" />
          )}
          Download PDF Report
        </button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Users className="h-5 w-5" />} label="Total Children" value={totals.total} hint="All districts" />
        <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Verified" value={totals.verified} />
        <StatCard icon={<GraduationCap className="h-5 w-5" />} label="Enrolled" value={totals.enrolled} />
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-bold text-slate-900">Children by District</h2>
        <Card className="mt-4 divide-y divide-slate-100">
          {sorted.map((r) => (
            <button
              key={r.district}
              onClick={() => setSelected(r.district === selected ? null : r.district)}
              className="w-full px-5 py-4 text-left transition hover:bg-blue-50/40 sm:px-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold text-slate-900">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  {r.district}
                </span>
                <span className="text-sm font-bold text-slate-900">{r.total}</span>
              </div>
              <div className="mt-2.5 h-2.5 rounded-full bg-slate-100">
                <div
                  className="h-2.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
                  style={{ width: `${(r.total / maxTotal) * 100}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>{r.verified} verified</span>
                <span>{r.pending} pending</span>
                <span>{r.enrolled} enrolled</span>
                <span>{successRate(r)}% success rate</span>
              </div>
            </button>
          ))}
        </Card>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-bold text-slate-900">Comparison Table</h2>
        <Card className="mt-4 hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5">District</th>
                  <th className="px-5 py-3.5">Registered</th>
                  <th className="px-5 py-3.5">Verified</th>
                  <th className="px-5 py-3.5">Pending</th>
                  <th className="px-5 py-3.5">Enrolled</th>
                  <th className="px-5 py-3.5">Girls</th>
                  <th className="px-5 py-3.5">Boys</th>
                  <th className="px-5 py-3.5">Special Needs</th>
                  <th className="px-5 py-3.5">Success Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((r) => (
                  <tr
                    key={r.district}
                    className="cursor-pointer transition hover:bg-blue-50/40"
                    onClick={() => setSelected(r.district)}
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900">{r.district}</td>
                    <td className="px-5 py-3.5 text-slate-700">{r.total}</td>
                    <td className="px-5 py-3.5 text-slate-700">{r.verified}</td>
                    <td className="px-5 py-3.5 text-slate-700">{r.pending}</td>
                    <td className="px-5 py-3.5 text-slate-700">{r.enrolled}</td>
                    <td className="px-5 py-3.5 text-slate-700">{r.girls}</td>
                    <td className="px-5 py-3.5 text-slate-700">{r.boys}</td>
                    <td className="px-5 py-3.5 text-slate-700">{r.special_needs}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={successRate(r) >= 50 ? 'green' : successRate(r) > 0 ? 'blue' : 'slate'}>
                        {successRate(r)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="mt-4 grid gap-4 md:hidden">
          {sorted.map((r) => (
            <Card key={r.district} className="p-5">
              <button className="w-full text-left" onClick={() => setSelected(r.district)}>
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-2 font-semibold text-slate-900">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    {r.district}
                  </p>
                  <Badge tone={successRate(r) >= 50 ? 'green' : successRate(r) > 0 ? 'blue' : 'slate'}>
                    {successRate(r)}%
                  </Badge>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <p className="text-slate-500">Registered: <strong className="text-slate-900">{r.total}</strong></p>
                  <p className="text-slate-500">Verified: <strong className="text-slate-900">{r.verified}</strong></p>
                  <p className="text-slate-500">Pending: <strong className="text-slate-900">{r.pending}</strong></p>
                  <p className="text-slate-500">Enrolled: <strong className="text-slate-900">{r.enrolled}</strong></p>
                  <p className="text-slate-500">Girls: <strong className="text-slate-900">{r.girls}</strong></p>
                  <p className="text-slate-500">Boys: <strong className="text-slate-900">{r.boys}</strong></p>
                </div>
              </button>
            </Card>
          ))}
        </div>
      </div>

      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white/95 px-6 py-5 backdrop-blur">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  {detail.district} District
                </h2>
                <p className="text-sm text-slate-500">{detail.total} registered children</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>
            <div className="px-6 py-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <MiniStat label="Verified" value={detail.verified} />
                <MiniStat label="Pending" value={detail.pending} />
                <MiniStat label="Enrolled" value={detail.enrolled} />
                <MiniStat label="Success Rate" value={`${successRate(detail)}%`} />
                <MiniStat label="Girls" value={detail.girls} />
                <MiniStat label="Boys" value={detail.boys} />
                <MiniStat label="Special Needs" value={detail.special_needs} />
                <MiniStat label="Waiting" value={detail.verified - detail.enrolled} />
              </div>
              <p className="mt-8 rounded-xl bg-blue-50 border border-blue-100 p-4 text-xs leading-relaxed text-blue-900">
                These are anonymous counts. Names, contact details, and other personal
                information of registered children are never shown publicly — they are visible
                only to signed-in education staff.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center">
      <p className="text-xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
