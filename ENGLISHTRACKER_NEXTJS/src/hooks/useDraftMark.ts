import { useRef } from 'react';
import { markAssignmentDraft } from '@/lib/draft-store';
import { getCurrentUser, safeLocalStorageGet } from '@/lib/local-store';

/** Returns a function that marks the lesson as started, once, on the learner's first answer. */
export function useDraftMark({ assignmentId, studentName, disabled }: { assignmentId?: string; studentName?: string; disabled?: boolean }) {
  const marked = useRef(false);
  return () => {
    if (marked.current || disabled || !assignmentId) return;
    const user = getCurrentUser();
    const name = studentName || (user?.role === 'student' ? user.displayName || user.username : safeLocalStorageGet('et_current_student'));
    if (!name) return;
    marked.current = true;
    markAssignmentDraft(assignmentId, name);
  };
}
