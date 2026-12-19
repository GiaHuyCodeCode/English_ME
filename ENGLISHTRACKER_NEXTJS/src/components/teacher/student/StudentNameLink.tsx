import Link from 'next/link';
import { getStudents } from '@/lib/local-store';
import { studentHref } from '@/lib/student-insights';

/** A student's name that opens their dashboard; plain text when the student is unknown. */
export function StudentNameLink({ name, id, className, label }: { name: string; id?: string; className?: string; label?: string }) {
  const href = id ? `/teacher/students/${id}` : studentHref(name, getStudents());
  if (!href) return label ? null : <span className={className}>{name}</span>;
  return (
    <Link href={href} className={`${className ?? ''} hover:text-primary hover:underline`} title="Xem dashboard học viên">
      {label ?? name}
    </Link>
  );
}
