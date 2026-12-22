'use client';

import { useId, useState } from 'react';
import { Minus, Plus, Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/input';
import { YoutubeEmbed } from '@/components/exercises/YoutubeEmbed';
import { DeviceVoiceNotice } from '@/components/exercises/DeviceVoiceNotice';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { extractVideoId, parseTimedScript } from '@/lib/youtube-script';
import type { DictationSentence } from '@/lib/types';

const STEP = 0.5;
const round = (n: number) => Math.round(n * 100) / 100;

/** Builds a lesson from a YouTube video: link, subtitle lines with start times, then fine-tuning each sentence by ear. */
export function YoutubeLessonPanel({
  sentences,
  onChange,
}: {
  sentences: DictationSentence[];
  onChange: (update: (prev: DictationSentence[]) => DictationSentence[]) => void;
}) {
  const id = useId();
  const [link, setLink] = useState(() => (sentences[0]?.videoId ? `https://youtu.be/${sentences[0].videoId}` : ''));
  const [script, setScript] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const { play, stop, isPlaying, source, blocked } = useSentenceAudio();
  const videoId = extractVideoId(link);
  const linked = sentences.filter((s) => s.videoId);

  const build = () => {
    if (!videoId) return;
    const result = parseTimedScript(script, videoId);
    setWarnings(result.warnings);
    if (result.sentences.length > 0) onChange(() => result.sentences);
  };
  const edit = (index: number, patch: Partial<DictationSentence>) =>
    onChange((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const nudge = (index: number, field: 'startTime' | 'endTime', by: number) => {
    const s = sentences[index];
    const value = Math.max(0, round((field === 'startTime' ? s.startTime : s.endTime ?? s.startTime) + by));
    edit(index, { [field]: value } as Partial<DictationSentence>);
  };

  return (
    <Card variant="muted" padding="md" className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Bài từ video YouTube</h3>
        <p className="text-xs text-muted-foreground">
          Học viên xem video nhúng chính thức của YouTube, mỗi câu được phát đúng đoạn của nó. Ứng dụng không tải video về.
        </p>
      </div>

      <Field label="Link video YouTube" hint={link && !videoId ? 'Link chưa đúng. Dán link dạng youtube.com/watch?v=… hoặc youtu.be/…' : undefined}>
        <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
      </Field>

      {videoId && <YoutubeEmbed videoId={videoId} />}

      <div className="space-y-2">
        <label htmlFor={`${id}-script`} className="text-xs font-medium text-foreground">
          Phụ đề có mốc thời gian (mỗi dòng một câu)
        </label>
        <Textarea id={`${id}-script`} value={script} onChange={(e) => setScript(e.target.value)} rows={6} placeholder={'0:05 Good morning, Riverside Sports Centre.\n0:09 B: Hello, I\'d like to book two tickets.'} className="font-mono text-xs" />
        <p className="text-xs text-muted-foreground">
          Mốc là lúc câu bắt đầu trong video (VD 0:05 hoặc 1:02:30). Phụ đề tự động của YouTube hay sai, nên hãy nghe và sửa lại từng câu trước khi lưu.
        </p>
        <Button variant="secondary" size="sm" onClick={build} disabled={!videoId || !script.trim()}>
          Tạo câu từ phụ đề
        </Button>
        {warnings.length > 0 && (
          <ul role="status" className="list-disc space-y-0.5 pl-5 text-xs text-warning">
            {warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        )}
      </div>

      {linked.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-foreground">Chỉnh mốc từng câu ({linked.length} câu)</h4>
          {source === 'device' && <DeviceVoiceNotice />}
          {blocked && <p role="status" className="text-xs font-medium text-warning">Trình duyệt chưa tự phát video. Bấm nút phát trên video rồi thử lại.</p>}
          <ul className="space-y-2">
            {sentences.map((s, i) =>
              s.videoId ? (
                <li key={`${s.id}-${i}`} className="space-y-2 rounded-md border border-border p-2.5">
                  <div className="flex items-start gap-2">
                    <Badge variant="success">{i + 1}</Badge>
                    <p className="min-w-0 flex-1 break-words text-sm">{s.text || <span className="text-muted-foreground">(chưa có chữ)</span>}</p>
                    <Button variant="secondary" size="icon" className="min-h-11 min-w-11 shrink-0" aria-label={`Nghe thử câu ${i + 1}`} onClick={() => (isPlaying ? stop() : play(s))}>
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(['startTime', 'endTime'] as const).map((field) => (
                      <div key={field} className="flex items-center gap-1.5">
                        <span className="w-14 shrink-0 text-xs text-muted-foreground">{field === 'startTime' ? 'Bắt đầu' : 'Kết thúc'}</span>
                        <Button variant="outline" size="icon-sm" aria-label={`Lùi ${STEP} giây ${field === 'startTime' ? 'điểm bắt đầu' : 'điểm kết thúc'} câu ${i + 1}`} onClick={() => nudge(i, field, -STEP)}>
                          <Minus className="h-3.5 w-3.5" />
                        </Button>
                        <Input
                          type="number"
                          step="0.1"
                          min="0"
                          value={field === 'startTime' ? s.startTime : s.endTime ?? 0}
                          aria-label={`${field === 'startTime' ? 'Giây bắt đầu' : 'Giây kết thúc'} câu ${i + 1}`}
                          onChange={(e) => edit(i, { [field]: Math.max(0, parseFloat(e.target.value) || 0) } as Partial<DictationSentence>)}
                          className="h-9 w-24 font-mono text-xs"
                        />
                        <Button variant="outline" size="icon-sm" aria-label={`Tiến ${STEP} giây ${field === 'startTime' ? 'điểm bắt đầu' : 'điểm kết thúc'} câu ${i + 1}`} onClick={() => nudge(i, field, STEP)}>
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  {(s.endTime ?? 0) <= s.startTime && <p className="text-xs font-medium text-destructive">Mốc kết thúc phải lớn hơn mốc bắt đầu.</p>}
                </li>
              ) : null,
            )}
          </ul>
        </div>
      )}
    </Card>
  );
}
