'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  getAssignments,
  getSubmissions,
  getDailyTrackings,
  Assignment,
  Submission,
  DailyTracking,
  seedIfEmpty,
  hydrateFromBackend,
  DATA_HYDRATED_EVENT,
  autoUnhideScheduledAssignments,
  isTeacherAuthenticated,
} from '@/lib/local-store';
import { toLocalDateString } from '@/lib/utils';

export function useTeacherData() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [trackings, setTrackings] = useState<DailyTracking[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(toLocalDateString());
  const [isSyncing, setIsSyncing] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadLocal = useCallback(() => {
    autoUnhideScheduledAssignments();
    setAssignments(getAssignments(true));
    setSubmissions(getSubmissions());
    setTrackings(getDailyTrackings());
  }, []);

  // Callers refresh after a write (or from a button, which passes an event): fetch fresh by default.
  // Only the mount effect passes `false`, so it can reuse the request AuthGuard already started.
  const refreshData = useCallback(async (force: unknown = true) => {
    loadLocal();
    setIsRefreshing(true);
    try {
      const ok = await hydrateFromBackend(force !== false);
      if (ok) {
        loadLocal();
      }
    } catch (e) {
      console.warn('Lỗi kết nối khi đồng bộ dữ liệu:', e);
    } finally {
      setIsRefreshing(false);
    }
  }, [loadLocal]);

  useEffect(() => {
    setIsUnlocked(isTeacherAuthenticated());
    seedIfEmpty();
    refreshData(false);
  }, [refreshData]);

  // Background refreshes (e.g. cached data shown first, then network data arrives) update the view.
  useEffect(() => {
    window.addEventListener(DATA_HYDRATED_EVENT, loadLocal);
    return () => window.removeEventListener(DATA_HYDRATED_EVENT, loadLocal);
  }, [loadLocal]);

  return {
    isUnlocked,
    setIsUnlocked,
    assignments,
    setAssignments,
    submissions,
    setSubmissions,
    trackings,
    setTrackings,
    selectedDate,
    setSelectedDate,
    isSyncing,
    setIsSyncing,
    isRefreshing,
    loadLocal,
    refreshData,
  };
}
