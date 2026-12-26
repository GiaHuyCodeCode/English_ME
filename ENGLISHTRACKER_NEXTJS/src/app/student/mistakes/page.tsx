'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { ComprehensionStage } from '@/components/exercises/ComprehensionStage';
import { MultipleChoiceExercise } from '@/components/exercises/MultipleChoiceExercise';
import { SentenceFeedback } from '@/components/exercises/WritingReview';
import { YoutubeEmbed } from '@/components/exercises/YoutubeEmbed';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Textarea } from '@/components/ui/input';
import { hydrateFromBackend, seedIfEmpty } from '@/lib/local-store';
import type { Mistake } from '@/lib/mistakes';
import { bestAnswer } from '@/lib/sentence-scoring';
import { currentStudentName, getDueMistakes, getMistakes, rememberAnswer } from '@/lib/student-practice';
import type { QuizQuestion } from '@/lib/types';
import { LANGUAGE } from '@/lib/language';

export default function MistakesPage() {
  return (
    <HeroGateGuard>
      <MistakesContent />
    </HeroGateGuard>
  );
}

function MistakesContent() {
  const router = useRouter();
  const [name, setName] = useState('');
  /** Null while loading. A round never changes once it is shown, so late data cannot swap the question being answered. */
  const [items, setItems] = useState<Mistake[] | null>(null);
  const [round, setRound] = useState(0);
  /** Set when a result screen sent the learner here for one lesson. */
  const lesson = useRef<string | undefined>(undefined);
  const due = () => getDueMistakes(currentStudentName(), lesson.current);
  const all = () => getMistakes(currentStudentName(), lesson.current);

  useEffect(() => {
    seedIfEmpty();
    const who = currentStudentName();
    setName(who);
    lesson.current = new URLSearchParams(window.location.search).get('bai') ?? undefined;
    if (getMistakes(who, lesson.current).length) return setItems(getDueMistakes(who, lesson.current));
    let active = true;
    const load = () => { if (active) setItems(getDueMistakes(currentStudentName(), lesson.current)); };
    void hydrateFromBackend().then(load, load);
    return () => { active = false; };
  }, []);

  const leave = () => router.push('/student/lessons');
  return (
    <div className="space-y-6">
      <header className="tower-room-header flex items-start gap-3">
        <button type="button" onClick={leave} className="tower-back inline-flex shrink-0 cursor-pointer" aria-label="Về trang tự luyện">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Tự luyện</span>
        </button>
        <div className="min-w-0">
          <h1 className="tower-heading">Sổ câu sai</h1>
          <p className="tower-info mt-1 text-sm">Làm đúng ngay ở 2 ngày khác nhau thì câu rời sổ. Lượt này không tính điểm.</p>
        </div>
      </header>

      <div className="tower-paper tower-workbench">
        {items === null ? (
          <p role="status" className="text-sm text-secondary-foreground">Đang tải...</p>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-5 w-5" />}
            title={all().length ? 'Hôm nay em đã làm đúng hết' : 'Không có câu nào cần làm lại'}
            description={all().length
              ? `Còn ${all().length} câu cần đúng thêm một ngày nữa. Ngày mai quay lại nhé.`
              : 'Câu hỏi hoặc câu viết em làm sai trong bài học sẽ vào sổ này.'}
            action={<Button variant="secondary" className="min-h-11" onClick={leave}>Về trang tự luyện</Button>}
          />
        ) : (
          <Practice
            key={round}
            items={items}
            onResult={(item, correct) => rememberAnswer(name || currentStudentName(), item, correct)}
            countLeft={() => ({ due: due().length, all: all().length })}
            onAgain={() => { setItems(due()); setRound((n) => n + 1); }}
            onLeave={leave}
          />
        )}
      </div>
    </div>
  );
}

function Practice({ items, onResult, countLeft, onAgain, onLeave }: {
  items: Mistake[];
  onResult: (item: Mistake, correct: boolean) => void;
  countLeft: () => { due: number; all: number };
  onAgain: () => void;
  onLeave: () => void;
}) {
  const [queue, setQueue] = useState(items);
  const [index, setIndex] = useState(0);
  const [checked, setChecked] = useState(false);
  const [correctNow, setCorrectNow] = useState(false);
  const [right, setRight] = useState({ first: 0, second: 0 });
  const topRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const item = queue[index];
  const second = index >= items.length;

  useEffect(() => {
    if (checked) nextRef.current?.focus({ preventScroll: true });
  }, [checked]);

  const answered = useCallback((correct: boolean) => {
    setChecked(true);
    setCorrectNow(correct);
    if (correct) setRight((r) => (second ? { ...r, second: r.second + 1 } : { ...r, first: r.first + 1 }));
    else if (!second) setQueue((q) => [...q, item]);
    // Only the first round counts: a retry comes right after seeing the answer.
    if (!second) onResult(item, correct);
  }, [item, onResult, second]);

  const next = () => {
    setChecked(false);
    setIndex((i) => i + 1);
    topRef.current?.scrollIntoView({ block: 'nearest' });
    topRef.current?.focus({ preventScroll: true });
  };

  if (!item) {
    const left = countLeft();
    return (
      <div className="space-y-4 text-center">
        <CheckCircle2 className="mx-auto h-6 w-6 text-success" aria-hidden="true" />
        <div role="status" className="space-y-1">
          <p className="text-base font-semibold">Làm đúng ngay {right.first}/{items.length} câu</p>
          {right.second > 0 && <p className="text-sm text-secondary-foreground">Làm lại lần hai đúng thêm {right.second} câu.</p>}
          <p className="text-sm text-secondary-foreground">{left.all > 0 ? `Trong sổ còn ${left.all} câu. Mỗi câu cần làm đúng ngay ở 2 ngày khác nhau.` : 'Trong sổ không còn câu nào.'}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {left.due > 0 && <Button className="min-h-11" onClick={onAgain}>Làm tiếp {left.due} câu</Button>}
          <Button variant={left.due > 0 ? 'secondary' : 'primary'} className="min-h-11" onClick={onLeave}>Về trang tự luyện</Button>
        </div>
      </div>
    );
  }

  const { question } = item;
  return (
    <div className="space-y-4">
      <div ref={topRef} tabIndex={-1} className="scroll-mt-20 space-y-1 outline-none">
        <Badge variant={second ? 'warning' : 'success'}>
          {second ? `Làm lại ${index - items.length + 1}/${queue.length - items.length}` : `Câu ${index + 1}/${items.length}`}
        </Badge>
        {!second && (
          <p role="status" className="text-sm text-secondary-foreground">
            {!checked
              ? `Tiến độ: ${item.days.length}/2 ngày đúng`
              : !correctNow
                ? 'Chưa đúng: tiến độ về 0/2.'
                : item.days.length ? 'Đúng 2/2 ngày: câu này đã rời sổ.' : 'Đúng 1/2 ngày. Làm đúng thêm một ngày khác nữa.'}
          </p>
        )}
        <h2 className="break-words text-base font-semibold">{item.assignmentTitle}</h2>
      </div>

      {item.kind === 'quiz' && (
        <MultipleChoiceExercise key={index} questions={[question]} passage={item.passage} allowHints={item.allowHints} isPracticeOnly hideSidebar onAnswer={answered} />
      )}
      {item.kind === 'listening' && item.sentences && (
        <>
          {item.sentences[0]?.videoId && <YoutubeEmbed videoId={item.sentences[0].videoId} />}
          <ComprehensionStage key={index} sentences={item.sentences} questions={[question]} plays={0} onAnswer={answered} />
        </>
      )}
      {item.kind === 'sentence' && <SentencePractice key={index} question={question} onAnswer={answered} />}

      {checked && (
        <Button ref={nextRef} size="lg" className="w-full sm:w-auto" onClick={next} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }}>
          {index + 1 >= queue.length ? 'Xem kết quả' : 'Câu tiếp theo'}
        </Button>
      )}
    </div>
  );
}

function SentencePractice({ question, onAnswer }: { question: QuizQuestion; onAnswer: (correct: boolean) => void }) {
  const [typed, setTyped] = useState('');
  const [best, setBest] = useState<ReturnType<typeof bestAnswer> | null>(null);
  const text = typed.trim();
  const check = () => {
    if (!text) return;
    const result = bestAnswer(text, question.answer, question.accept);
    setBest(result);
    onAnswer(result.accuracy === 100);
  };

  return (
    <Card className="space-y-4">
      <p className="break-words text-lg font-semibold leading-relaxed">{question.question}</p>
      {question.hint && <p className="text-sm text-secondary-foreground">Gợi ý: <strong className="text-foreground">{question.hint}</strong></p>}
      {best ? (
        <div role="status" className="space-y-2">
          <p className={`flex items-center gap-2 text-sm font-semibold ${best.accuracy === 100 ? 'text-success' : 'text-warning'}`}>
            {best.accuracy === 100 ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
            {best.accuracy === 100 ? 'Đúng rồi' : `Đúng ${best.accuracy}%`}
          </p>
          <SentenceFeedback typed={text} model={best.model} accuracy={best.accuracy} />
          {question.explanation && <p className="whitespace-pre-line text-sm text-secondary-foreground">{question.explanation}</p>}
        </div>
      ) : (
        <>
          <label className="block space-y-1.5 text-sm font-medium text-secondary-foreground">
            Viết câu này bằng {LANGUAGE.name}
            <Textarea
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                if (!e.repeat) check();
              }}
              rows={2}
              className="text-base"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>
          <Button size="lg" className="w-full" disabled={!text} onClick={check}>Kiểm tra</Button>
        </>
      )}
    </Card>
  );
}
