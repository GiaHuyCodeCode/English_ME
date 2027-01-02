'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlayerHero } from '@/components/gacha/PlayerHero';
import { ArrowLeft, Headphones, Mic } from 'lucide-react';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getCurrentUser, hydrateFromBackend, safeLocalStorageGet } from '@/lib/local-store';
import { readLobbySchedule } from '@/lib/lobby-schedule';
import { getQuestHref } from '@/lib/quest-map';
import { townLessons, type TownLesson } from '@/lib/town/lessons';
import { SCENES, type SceneId } from '@/lib/town/scene';

/** Places on the map picture, in percent of it (measured by scripts/town-scenes/build.mjs). */
const PLACES: { id?: SceneId; label: string; x: number; y: number }[] = [
  { id: 'restaurant', label: SCENES.restaurant.label, x: 24.3, y: 38.5 },
  { id: 'office', label: SCENES.office.label, x: 50, y: 38.5 },
  { label: 'Phòng họp', x: 75.7, y: 38.5 },
  { label: 'Phỏng vấn', x: 18.9, y: 83.9 },
  { label: 'Cửa hàng', x: 50, y: 83.9 },
  { label: 'Ngân hàng', x: 81.1, y: 83.9 },
];

export default function TownPage() {
  return (
    <HeroGateGuard>
      <Town />
    </HeroGateGuard>
  );
}

function Town() {
  const [lessons, setLessons] = useState<Record<SceneId, TownLesson[]>>();
  const [place, setPlace] = useState<SceneId | null>(null);

  useEffect(() => {
    let active = true;
    const read = () => {
      const user = getCurrentUser();
      const name = (user?.role === 'student' ? user.displayName || user.username : safeLocalStorageGet('et_current_student')) || '';
      const schedule = readLobbySchedule(name, user?.studentId || user?.id);
      setLessons(townLessons(schedule.visible, schedule.submittedIds));
    };
    void hydrateFromBackend().catch(() => {}).then(() => { if (active) read(); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('khu');
    if (wanted && Object.hasOwn(SCENES, wanted)) setPlace(wanted as SceneId);
  }, []);

  const open = (id: SceneId | null) => {
    setPlace(id);
    window.history.replaceState(null, '', id ? `/student/town?khu=${id}` : '/student/town');
  };
  const todo = (id: SceneId) => lessons?.[id].filter((l) => !l.done).length ?? 0;

  return (
    <main className="mx-auto w-full max-w-4xl space-y-4 px-3 py-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-[#f8f1e5]">Thị trấn</h1>
        <Link href="/" className={buttonVariants({ variant: 'secondary', className: 'min-h-11' })}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Về sảnh
        </Link>
      </div>

      <div className="relative aspect-[1200/737] w-full overflow-hidden rounded-lg border border-border">
        <img src="/town/map.webp" alt="Bản đồ thị trấn" className="h-full w-full" />
        {PLACES.map((p) => {
          const style = { left: `${p.x}%`, top: `${p.y}%` };
          const box = 'absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-md border px-1 text-[11px] font-semibold sm:px-3 sm:text-sm';
          if (!p.id) {
            return <span key={p.label} style={style} className={`${box} border-white/20 bg-black/55 py-0.5 text-white/85`}>{p.label}<span className="hidden sm:inline"> · Sắp mở</span></span>;
          }
          const id = p.id;
          return (
            <button key={id} type="button" style={style} aria-pressed={place === id} onClick={() => open(id)}
              className={`${box} min-h-11 cursor-pointer border-white/40 text-white ${place === id ? 'bg-primary text-primary-foreground' : 'bg-black/75 hover:bg-black/90'}`}>
              {p.label}
              {todo(id) > 0 && <span className="absolute -right-1.5 -top-2 rounded-full bg-[#f6cf6b] px-1.5 text-[11px] text-[#1a1426]" aria-label={`${todo(id)} bài chưa làm`}>{todo(id)}</span>}
            </button>
          );
        })}
      </div>

      <Link href="/student/tui-me?tab=chest" className={buttonVariants({ variant: 'secondary', className: 'min-h-11 gap-2' })}>
        <PlayerHero scale={0.6} /> Đổi nhân vật của bạn
      </Link>

      {!lessons ? (
        <p role="status" className="text-sm text-[#c9c3d6]">Đang tải bài…</p>
      ) : !place ? (
        <p className="text-sm text-[#c9c3d6]">Chọn Quán ăn hoặc Văn phòng. Các khu khác sắp mở.</p>
      ) : (
        <Card padding="md" className="space-y-2">
          <h2 className="font-bold text-foreground">{SCENES[place].label} · nói chuyện với {SCENES[place].npcName}</h2>
          {lessons[place].length === 0 && <p className="text-sm text-muted-foreground">Chưa có bài ở khu này. Bạn chờ thầy giao bài nhé.</p>}
          <ul className="divide-y divide-border">
            {lessons[place].map(({ assignment, done }) => {
              const speaking = assignment.type === 'shadowing';
              const Icon = speaking ? Mic : Headphones;
              return (
                <li key={assignment.id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <span className="min-w-0 flex-1 basis-40 break-words text-sm font-medium text-foreground">{assignment.title}</span>
                  {done && <Badge variant="success">Đã làm</Badge>}
                  <Link
                    href={done ? `${getQuestHref(assignment)}?practice=true` : getQuestHref(assignment)}
                    className={buttonVariants({ variant: done ? 'secondary' : 'primary', className: 'min-h-11 min-w-24' })}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" /> {speaking ? 'Nói' : 'Nghe'}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </main>
  );
}
