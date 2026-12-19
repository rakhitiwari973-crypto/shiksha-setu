import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { useAuth } from './auth';
import type { Student } from './constants';

export function useStudents() {
  const { user, loading: authLoading } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const { data, error: err } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError('Could not load student records. Please try again.');
    } else {
      setStudents((data ?? []) as Student[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      // Signed out: clear any personal data from memory immediately.
      setStudents([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    refresh();
  }, [user, authLoading, refresh]);

  return { students, loading, error, refresh };
}
