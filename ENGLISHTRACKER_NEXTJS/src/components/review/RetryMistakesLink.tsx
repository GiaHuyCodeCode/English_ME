'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Headphones } from 'lucide-react';
import { vnDay } from '@/lib/listening-errors';
import { wrongToRedo, type MistakeLog } from '@/lib/mistakes';
import { currentStudentName, MISTAKE_BOOK, readPracticeLog } from '@/lib/student-practice';
import type { Assignment, Submission } from '@/lib/types';

/** Leads from a result to the books that hold its wrong answers. Shown only to the learner who did the work. */
export function RetryMistakesLink({ submission, assignment }: { submission?: Submission | null; assignment?: Assignment | null }) {
  const [count, setCount] = useState({ questions: 0, sentences: 0 });

  useEffect(() => {
    const name = currentStudentName();
    setCount(
      submission && assignment && name && submission.studentName === name
        ? wrongToRedo(submission, assignment, { done: readPracticeLog<MistakeLog>(MISTAKE_BOOK, name), day: vnDay() })
        : { questions: 0, sentences: 0 },
    );
  }, [submission, assignment]);

  if (!count.questions && !count.sentences) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {count.questions > 0 && (
        <Link href={`/student/mistakes?bai=${encodeURIComponent(assignment!.id)}`} className="tower-back tower-cta inline-flex min-h-11">
          <AlertCircle size={16} aria-hidden="true" /> Làm lại {count.questions} câu sai
        </Link>
      )}
      {count.sentences > 0 && (
        <Link href="/student/listening-errors" className="tower-back tower-cta inline-flex min-h-11">
          <Headphones size={16} aria-hidden="true" /> Sổ lỗi nghe: {count.sentences} câu sai
        </Link>
      )}
    </div>
  );
}
