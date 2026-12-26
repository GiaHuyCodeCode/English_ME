'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Headphones, Volume2 } from 'lucide-react';
import { getAssignments, getSubmissionsByStudent, hydrateFromBackend, seedIfEmpty } from '@/lib/local-store';
import { currentStudentName, PRACTICE_DAYS, practiceSince, readPracticeLog, savePracticeLog } from '@/lib/student-practice';
import {
  collectListeningErrors,
  countByKind,
  ERROR_LABELS,
  pickPracticeSentences,
  recordPractice,
  troubleWords,
  isFixed,
  vnDay,
  type ErrorEvent,
  type PracticeLog,
} from '@/lib/listening-errors';
import { alignDictation } from '@/lib/dictation-scoring';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { DeviceVoiceNotice } from '@/components/exercises/DeviceVoiceNotice';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { isComposing } from '@/lib/text-input';
import { EmptyState } from '@/components/ui/empty-state';
import { MarkedWord } from '@/components/exercises/DictationSentenceReview';

const BOOK = 'et_listening_practice';

export default function ListeningErrorsPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [events, setEvents] = useState<ErrorEvent[] | null>(null);
  const [log, setLog] = useState<PracticeLog>({});
  const [practising, setPractising] = useState(false);
  const { play, source } = useSentenceAudio();

  useEffect(() => {
    seedIfEmpty();
    const who = currentStudentName();
    setName(who);
    setLog(readPracticeLog<PracticeLog>(BOOK, who));
    const load = () =>
      setEvents(
        collectListeningErrors(getSubmissionsByStudent(who), getAssignments(true), {
          student: who,
          sinceMs: practiceSince(),
        }),
      );
    load();
    void hydrateFromBackend().then(load, load);
  }, []);

  const open = useMemo(() => (events ?? []).filter((e) => !isFixed(log, `${e.assignmentId}:${e.sentenceId}`)), [events, log]);
  const kinds = useMemo(() => countByKind(open).filter((k) => k.count > 0), [open]);
  const words = useMemo(() => troubleWords(open, 10), [open]);
  const queue = useMemo(() => pickPracticeSentences(events ?? [], log, 10), [events, log]);

  const saveLog = (next: PracticeLog) => {
    setLog(next);
    savePracticeLog(BOOK, name, next);
  };

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex items-start gap-3">
        <button type="button" onClick={() => router.push('/student/lessons')} className="tower-back inline-flex shrink-0 cursor-pointer" aria-label="Về trang tự luyện">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Tự luyện</span>
        </button>
        <div className="min-w-0">
          <p className="tower-kicker mb-1"><span className="tower-kicker-gem" aria-hidden="true" /> Sổ lỗi nghe</p>
          <h1 className="tower-heading">Lỗi nghe chép {PRACTICE_DAYS} ngày qua</h1>
          <p className="tower-info mt-1 text-sm">Xem mình hay sai kiểu nào và luyện đúng những câu đó.</p>
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-5">
        {events === null ? null : events.length === 0 ? (
          <EmptyState
            icon={<Headphones className="h-5 w-5" />}
            title="Chưa có lỗi nào để xem"
            description="Làm vài bài Nghe chép trước. Các bài làm từ trước khi có chấm từng từ không lưu câu em gõ nên không vào sổ."
            action={<Button variant="secondary" onClick={() => router.push('/student/lessons')}>Đi tới bài tập</Button>}
          />
        ) : practising ? (
          <Practice
            items={queue}
            onDone={() => setPractising(false)}
            onResult={(key, correct) => saveLog(recordPractice(log, key, correct, vnDay()))}
            play={play}
            deviceVoice={source === 'device'}
          />
        ) : (
          <>
            {kinds.length === 0 ? (
              <Card variant="muted" padding="md" className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                <p className="text-sm font-medium">Em đã sửa hết các lỗi gần đây. Làm thêm bài mới nhé.</p>
              </Card>
            ) : (
              <>
                <Card variant="muted" padding="md" className="space-y-3">
                  <h2 className="text-base font-semibold">Em hay sai kiểu nào</h2>
                  <ul className="space-y-1.5">
                    {kinds.map((k) => (
                      <li key={k.kind} className="flex items-center justify-between gap-3 text-sm">
                        <span>{ERROR_LABELS[k.kind].title}</span>
                        <Badge variant="warning">{k.count} lần</Badge>
                      </li>
                    ))}
                  </ul>
                  <p className="text-sm text-muted-foreground">{ERROR_LABELS[kinds[0].kind].tip}</p>
                </Card>

                <Card variant="muted" padding="md" className="space-y-3">
                  <h2 className="text-base font-semibold">Từ hay sai</h2>
                  <ul className="divide-y divide-border">
                    {words.map((w) => (
                      <li key={w.word} className="flex items-center gap-3 py-2">
                        <Button variant="secondary" size="icon" className="min-h-11 min-w-11 shrink-0" aria-label={`Nghe câu có từ ${w.word}`} onClick={() => play(w.events[w.events.length - 1].sentence)}>
                          <Volume2 className="h-4 w-4" />
                        </Button>
                        <div className="min-w-0 flex-1 text-sm">
                          <p className="font-semibold">{w.word}</p>
                          {w.typed.length > 0 && <p className="text-xs text-muted-foreground">Em từng gõ: {w.typed.join(', ')}</p>}
                        </div>
                        <Badge variant="danger">{w.count} lần</Badge>
                      </li>
                    ))}
                  </ul>
                  {source === 'device' && <DeviceVoiceNotice />}
                </Card>
              </>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setPractising(true)} disabled={queue.length === 0} className="min-h-11">
                Luyện lại {queue.length} câu hay sai
              </Button>
              <p className="text-xs text-muted-foreground">Gõ đúng một câu ở 2 ngày khác nhau thì câu đó được tính là đã sửa. Lượt này không tính điểm xếp hạng.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Practice({
  items,
  onDone,
  onResult,
  play,
  deviceVoice,
}: {
  items: ReturnType<typeof pickPracticeSentences>;
  onDone: () => void;
  onResult: (key: string, correct: boolean) => void;
  play: ReturnType<typeof useSentenceAudio>['play'];
  deviceVoice: boolean;
}) {
  const [queue] = useState(items);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState<boolean | null>(null);
  /** The latest wrong typing of this sentence. It stays on screen until the sentence is typed right. */
  const [missed, setMissed] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const current = queue[index];

  useEffect(() => {
    if (current) play(current.sentence);
    inputRef.current?.focus();
  }, [current, play]);

  if (!current) {
    return (
      <Card variant="muted" padding="md" className="space-y-3 text-center">
        <CheckCircle2 className="mx-auto h-6 w-6 text-success" aria-hidden="true" />
        <p className="text-base font-semibold">Xong lượt luyện: đúng {right}/{queue.length} câu</p>
        <Button onClick={onDone} className="min-h-11">Về sổ lỗi</Button>
      </Card>
    );
  }

  const align = missed === null ? null : alignDictation(current.sentence.text, missed);
  const check = () => {
    if (!typed.trim()) return;
    const ok = alignDictation(current.sentence.text, typed).perfect;
    // Only the first try counts: a retype comes right after seeing the sentence.
    if (missed === null) {
      if (ok) setRight((n) => n + 1);
      onResult(current.key, ok);
    }
    if (ok) setChecked(true);
    else {
      setMissed(typed);
      setTyped('');
      inputRef.current?.focus();
    }
  };
  const next = () => {
    setTyped('');
    setMissed(null);
    setChecked(null);
    setIndex((i) => i + 1);
  };

  return (
    <Card variant="muted" padding="md" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Badge variant="success">Câu {index + 1}/{queue.length}</Badge>
        <span className="text-xs text-muted-foreground">{current.assignmentTitle}</span>
      </div>
      <Button variant="secondary" onClick={() => play(current.sentence)} className="min-h-11">
        <Volume2 className="h-4 w-4" /> Nghe lại
      </Button>
      {deviceVoice && <DeviceVoiceNotice />}
      <label className="block space-y-1.5 text-sm font-medium">
        {missed === null ? 'Gõ lại câu em nghe được' : 'Gõ lại cho đúng cả câu để đi tiếp'}
        <Input
          ref={inputRef}
          value={typed}
          disabled={checked !== null}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.repeat && !isComposing(e)) (checked === null ? check : next)(); }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </label>
      {checked && <p role="status" className="text-sm font-semibold text-success">Đúng rồi!</p>}
      {!checked && align && (
        <div role="status" className="space-y-1">
          <p className="text-sm font-semibold text-destructive">Chưa đúng. So với câu đúng:</p>
          <p className="break-words text-base leading-relaxed">
            {align.ops.map((op, i) => <span key={i}><MarkedWord op={op} /> </span>)}
          </p>
        </div>
      )}
      {checked === null ? (
        <Button onClick={check} disabled={!typed.trim()} className="min-h-11">Kiểm tra</Button>
      ) : (
        <Button onClick={next} className="min-h-11">{index + 1 >= queue.length ? 'Xem kết quả' : 'Câu tiếp theo'}</Button>
      )}
    </Card>
  );
}
