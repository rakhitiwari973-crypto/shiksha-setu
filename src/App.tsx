import { useEffect, useState } from 'react';
import Navbar, { Footer, type PageId } from '@/components/Navbar';
import { AuthProvider, useAuth } from '@/lib/auth';
import { useStudents } from '@/lib/useStudents';
import Home from '@/pages/Home';
import Register from '@/pages/Register';
import Records from '@/pages/Records';
import Admin from '@/pages/Admin';
import Verify from '@/pages/Verify';
import Admissions from '@/pages/Admissions';
import Districts from '@/pages/Districts';
import Assistant from '@/pages/Assistant';
import SignIn from '@/pages/SignIn';
import { Spinner } from '@/components/ui';

const STAFF_PAGES: PageId[] = ['records', 'admin', 'verify', 'admissions'];

function Shell() {
  const [page, setPage] = useState<PageId>('home');
  const { user, loading } = useAuth();
  const { students, loading: studentsLoading, error, refresh } = useStudents();

  const navigate = (p: PageId) => {
    setPage(p);
    window.scrollTo({ top: 0 });
  };

  // If the session ends (sign-out, expiry) while viewing a staff page,
  // return the visitor to the public site.
  useEffect(() => {
    if (!loading && !user && STAFF_PAGES.includes(page)) {
      setPage('signin');
    }
  }, [loading, user, page]);

  function render() {
    if (loading) return <Spinner label="Checking your session…" />;
    switch (page) {
      case 'home':
        return <Home onNavigate={navigate} />;
      case 'register':
        return <Register onRegistered={refresh} onNavigate={navigate} />;
      case 'districts':
        return <Districts />;
      case 'assistant':
        return <Assistant />;
      case 'signin':
        return user ? (
          <Admin students={students} loading={studentsLoading} onNavigate={navigate} />
        ) : (
          <SignIn onBack={() => navigate('home')} />
        );
      case 'records':
        return user ? (
          <Records students={students} loading={studentsLoading} error={error} />
        ) : (
          <SignIn onBack={() => navigate('home')} />
        );
      case 'admin':
        return user ? (
          <Admin students={students} loading={studentsLoading} onNavigate={navigate} />
        ) : (
          <SignIn onBack={() => navigate('home')} />
        );
      case 'verify':
        return user ? (
          <Verify students={students} loading={studentsLoading} refresh={refresh} />
        ) : (
          <SignIn onBack={() => navigate('home')} />
        );
      case 'admissions':
        return user ? (
          <Admissions students={students} loading={studentsLoading} refresh={refresh} />
        ) : (
          <SignIn onBack={() => navigate('home')} />
        );
      default:
        return <Home onNavigate={navigate} />;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar page={page} onNavigate={navigate} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">{render()}</main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
