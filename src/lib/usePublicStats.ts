import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export interface PublicStatRow {
  district: string;
  total: number;
  verified: number;
  pending: number;
  enrolled: number;
  girls: number;
  boys: number;
  special_needs: number;
}

export function usePublicStats() {
  const [stats, setStats] = useState<PublicStatRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data, error: err } = await supabase.rpc('get_public_stats');
      if (err) {
        setError('Could not load statistics. Please try again later.');
      } else if (Array.isArray(data)) {
        setStats(data as PublicStatRow[]);
        setError(null);
      }
      setLoading(false);
    })();
  }, []);

  return { stats, loading, error };
}
