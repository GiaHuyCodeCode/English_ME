import type { ReactNode } from 'react';
import type { VocabCard } from '@/lib/types';
import { filledExample } from '@/lib/vocab-card';
import { LANGUAGE } from '@/lib/language';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="block">
      <span className="block text-xs font-medium text-muted-foreground">{label}</span>
      <span className="block break-words text-sm leading-relaxed text-foreground">{children}</span>
    </span>
  );
}

const en = (text: string) => <strong lang={LANGUAGE.htmlLang} className="font-semibold">{text}</strong>;

/**
 * Everything a new-format card teaches about its word, empty parts left out. It names the word, so it only belongs where
 * the word is already known. Spans only: a flashcard is one button, which may hold nothing else.
 */
export function WordDetail({ card }: { card: VocabCard }) {
  const detail = card.detail ?? {};
  const [before, answer, after] = filledExample(card);
  const synonyms = card.synonyms ?? [];
  const list = (items: ReactNode[]) => items.map((item, i) => <span key={i} className="block">{item}</span>);

  return (
    <span className="block space-y-2.5 text-left">
      {detail.secondary_meaning && <Row label="Nghĩa khác">{detail.secondary_meaning}</Row>}
      {card.example && (
        <Row label="Ví dụ">
          <span lang={LANGUAGE.htmlLang}>{before}{answer && <strong className="font-semibold underline underline-offset-4">{answer}</strong>}{after}</span>
        </Row>
      )}
      {detail.collocation && detail.collocation.length > 0 && (
        <Row label="Cụm từ hay đi cùng"><span lang={LANGUAGE.htmlLang}>{list(detail.collocation)}</span></Row>
      )}
      {detail.word_family && detail.word_family.length > 0 && (
        <Row label="Họ từ">{list(detail.word_family.map((item) => <>{en(item.word)}{item.pos && ` (${item.pos})`}{item.meaning && `: ${item.meaning}`}</>))}</Row>
      )}
      {(synonyms.length > 0 || detail.synonym_contrast) && (
        <Row label="Từ gần nghĩa">
          {list([
            ...synonyms.map((word) => <>{en(word)}{detail.synonym_notes?.[word] && `: ${detail.synonym_notes[word]}`}</>),
            ...(detail.synonym_contrast ? [<>Còn {en(card.word)}: {detail.synonym_contrast}</>] : []),
          ])}
        </Row>
      )}
      {detail.trap && <Row label="Dễ nhầm">{detail.trap}</Row>}
    </span>
  );
}
