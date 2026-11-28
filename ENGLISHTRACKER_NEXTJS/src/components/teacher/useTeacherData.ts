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
  syncAllFromCloud,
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

  const refreshData = useCallback(async () => {
    loadLocal();
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/assignments');
      if (res.ok) {
        const cloudData = await res.json();
        const hasChanges = syncAllFromCloud(cloudData);
        if (hasChanges) {
          loadLocal();
        }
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
    refreshData();
  }, [refreshData]);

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
