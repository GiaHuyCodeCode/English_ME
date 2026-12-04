import { useEffect, useState, type ReactNode } from 'react';
import { ANSWER_FEEDBACK_MS, answerRating } from './battle-presentation';
import styles from './VocabularyScene.module.css';

export default function AnswerFeedback({ phase, eventKey, enabled, children }: {
  phase: string;
  eventKey: string;
  enabled: boolean;
  children?: ReactNode;
}) {
  const rating = enabled ? answerRating(phase) : null;
  const key = eventKey + '|' + rating;
  const [expired, setExpired] = useState('');
  useEffect(() => {
    if (!rating) return;
    const timer = setTimeout(() => setExpired(key), ANSWER_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [key, rating]);

  return (
    <div className={styles.feedbackRail} role="status" aria-live="polite" aria-atomic="true">
      {rating && expired !== key ? (
        <span key={key} className={styles.answerRating} data-rating={rating}>{rating.toUpperCase()}</span>
      ) : children}
    </div>
  );
}
