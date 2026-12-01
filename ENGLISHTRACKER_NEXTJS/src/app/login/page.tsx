'use client';

import { useRouter } from 'next/navigation';
import { StudentCharacterPicker } from '@/components/auth/StudentCharacterPicker';

export default function StudentLoginPage() {
  const router = useRouter();
  return <StudentCharacterPicker onAuthenticated={() => router.push('/')} />;
}
