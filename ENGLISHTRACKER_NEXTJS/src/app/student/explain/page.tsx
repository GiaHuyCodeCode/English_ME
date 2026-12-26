'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AskAi, useAiStatus } from '@/components/ai/AskAi';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { askExplain } from '@/lib/ai';
import { dueTopics, recordExplanation, type TopicLog } from '@/lib/explain-schedule';
import { vnDay } from '@/lib/listening-errors';
import { currentStudentName, readPracticeLog, savePracticeLog } from '@/lib/student-practice';

const BOOK = 'et_explain_topics';

/** The Feynman technique for any subject or language: teach it simply, see the gaps, teach it again later. */
export default function ExplainPage() {
  const router = useRouter();
  const { ready } = useAiStatus();
  const [log, setLog] = useState<TopicLog>({});
  const [topic, setTopic] = useState('');
  const [text, setText] = useState('');
  const [round, setRound] = useState(0);

  useEffect(() => setLog(readPracticeLog<TopicLog>(BOOK, currentStudentName())), []);

  const due = dueTopics(log, vnDay());
  const change = (write: () => void) => { write(); setRound((n) => n + 1); };
  const complete = topic.trim() && text.trim();

  return (
    <div className="space-y-6">
      <header className="tower-room-header flex items-start gap-3">
        <button type="button" onClick={() => router.push('/student/lessons')} className="tower-back inline-flex shrink-0 cursor-pointer" aria-label="Về trang tự luyện">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="tower-heading">Giảng lại</h1>
          <p className="tower-info text-sm">Giải thích như đang dạy một người chưa biết gì. Chỗ nào bí là chỗ cần học lại.</p>
        </div>
      </header>

      <div className="tower-paper tower-workbench">
        <div className="max-w-3xl space-y-5">
        {due.length > 0 && (
          <section aria-labelledby="explain-due">
            <h2 id="explain-due" className="text-base font-bold">Đến hạn giảng lại</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {due.map((name) => (
                <li key={name} className="min-w-0 max-w-full">
                  <Button variant="secondary" className="h-auto min-h-11 max-w-full whitespace-normal break-words text-left" onClick={() => change(() => { setTopic(name); setText(''); })}>{name}</Button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="space-y-2">
          <label htmlFor="explain-topic" className="block text-sm font-medium text-secondary-foreground">Chủ đề</label>
          <Input id="explain-topic" value={topic} maxLength={200} onChange={(e) => change(() => setTopic(e.target.value))} placeholder="Ví dụ: thì hiện tại hoàn thành" className="text-base" />
        </div>
        <div className="space-y-2">
          <label htmlFor="explain-text" className="block text-sm font-medium text-secondary-foreground">Lời giảng của bạn</label>
          <Textarea id="explain-text" value={text} rows={8} maxLength={6000} onChange={(e) => change(() => setText(e.target.value))} placeholder="Viết bằng lời của bạn, kèm một ví dụ. Đừng chép lại sách." className="resize-y text-base leading-relaxed" />
        </div>
        {complete ? (
          <AskAi
            key={round}
            label="Kiểm tra lời giảng"
            nextLabel="Người học hỏi tiếp"
            caveat="Nhận xét của AI, có thể sai. Chỗ nào còn nghi ngờ, hãy tra lại."
            ask={() => askExplain(topic, text)}
            onFeedback={(f) => {
              const name = currentStudentName();
              const next = recordExplanation(readPracticeLog<TopicLog>(BOOK, name), topic, f.fixes.length === 0, vnDay());
              savePracticeLog(BOOK, name, next);
              setLog(next);
            }}
          />
        ) : null}
        {!ready && <p className="text-sm text-secondary-foreground">Phần AI chưa được bật, nên chưa kiểm tra được lời giảng.</p>}
        </div>
      </div>
    </div>
  );
}
