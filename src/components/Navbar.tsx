import { useState, type ReactNode } from 'react';
import {
  GraduationCap,
  Menu,
  X,
  Home,
  UserPlus,
  FolderOpen,
  LayoutDashboard,
  ShieldCheck,
  Route,
  BarChart3,
  Bot,
  LogIn,
  LogOut,
  FileDown,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

export type PageId =
  | 'home'
  | 'register'
  | 'districts'
  | 'assistant'
  | 'signin'
  | 'records'
  | 'admin'
  | 'verify'
  | 'admissions';

const PUBLIC_ITEMS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'register', label: 'Register Student', icon: UserPlus },
  { id: 'districts', label: 'District Statistics', icon: BarChart3 },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
];

const STAFF_ITEMS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'admin', label: 'Admin Dashboard', icon: LayoutDashboard },
  { id: 'records', label: 'Student Records', icon: FolderOpen },
  { id: 'verify', label: 'Verification', icon: ShieldCheck },
  { id: 'admissions', label: 'Admission Tracking', icon: Route },
];

export default function Navbar({
  page,
  onNavigate,
}: {
  page: PageId;
  onNavigate: (p: PageId) => void;
}) {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const go = (p: PageId) => {
    setOpen(false);
    onNavigate(p);
  };

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    onNavigate('home');
  }

  const items = user ? [...PUBLIC_ITEMS, ...STAFF_ITEMS] : PUBLIC_ITEMS;

  const desktopItems = user ? STAFF_ITEMS : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button onClick={() => go('home')} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900">
              Shiksha Setu
            </span>
            <span className="hidden text-[11px] text-slate-500 sm:block">
              Every Child Deserves Education
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {items.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            const isStaff = (STAFF_ITEMS as { id: PageId }[]).some((s) => s.id === item.id);
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : isStaff
                      ? 'text-blue-800/80 hover:bg-blue-50/60 hover:text-blue-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
          {user ? (
            <button
              onClick={handleSignOut}
              className="ml-2 flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => go('signin')}
              className="ml-2 flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <LogIn className="h-4 w-4" />
              Staff Sign-In
            </button>
          )}
        </nav>

        <button
          onClick={() => setOpen(!open)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 shadow-lg lg:hidden">
          {user && (
            <p className="mb-1 px-3 pt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              Public
            </p>
          )}
          {PUBLIC_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
          {user && (
            <>
              <p className="mb-1 mt-3 px-3 text-xs font-semibold uppercase tracking-wide text-blue-400">
                Staff Area
              </p>
              {STAFF_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      active ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
              <button
                onClick={handleSignOut}
                className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

export function Footer({ onNavigate }: { onNavigate: (p: PageId) => void }) {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <GraduationCap className="h-4 w-4" />
              </span>
              <span className="font-bold text-slate-900">Shiksha Setu</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
              A public initiative to identify out-of-school children and connect them with
              government education support schemes.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Quick Links</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button onClick={() => onNavigate('register')} className="text-slate-500 transition hover:text-blue-700">
                  Register a Child
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('districts')} className="text-slate-500 transition hover:text-blue-700">
                  District Statistics
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('assistant')} className="text-slate-500 transition hover:text-blue-700">
                  AI Assistant
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('signin')} className="text-slate-500 transition hover:text-blue-700">
                  Staff Sign-In
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">Helpline</p>
            <p className="mt-3 text-sm text-slate-500">
              Toll-free education helpline
              <br />
              <span className="font-semibold text-slate-900">1800-123-4567</span>
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
              <FileDown className="h-3.5 w-3.5" />
              Reports available as PDF downloads.
            </p>
          </div>
        </div>
        <p className="mt-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Shiksha Setu. Every child deserves education. Demonstration
          platform with fictional data; children's records are protected.
        </p>
      </div>
    </footer>
  );
}
