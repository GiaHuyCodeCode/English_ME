// The line shown when a battle ends: what it paid in coins. Pure, so it can be tested without a browser.

export interface CoinsReward {
  coins: number;
  /** 0 for a paid quest; 1-3 for practice of the same lesson that day; 4+ pays nothing. */
  attemptNo: number;
  capped?: boolean;
}

/** Practice pays 3 times a day per lesson (see GachaEconomy.practiceCoins on the server). */
export const PRACTICE_PAID_ATTEMPTS = 3;

export function coinsMessage(reward: CoinsReward | null | undefined, walletDelta: number): { title: string; detail?: string } {
  if (reward) {
    const practice = reward.attemptNo > 0;
    if (reward.coins > 0) {
      return {
        title: `+${reward.coins} coin`,
        detail: practice
          ? `Luyện tập lần ${reward.attemptNo}/${PRACTICE_PAID_ATTEMPTS} hôm nay${reward.attemptNo < PRACTICE_PAID_ATTEMPTS ? ' · các lần sau nhận ít coin hơn' : ' · hết lượt nhận coin của bài này hôm nay'}`
          : undefined,
      };
    }
    return {
      title: '+0 coin',
      detail: practice
        ? `Bài này đã luyện ${PRACTICE_PAID_ATTEMPTS} lần hôm nay, các lần luyện tiếp không nhận thêm coin`
        : 'Chưa đúng câu nào nên chưa được coin',
    };
  }
  return { title: walletDelta > 0 ? `+${walletDelta} coin` : 'Coin của bài này đã được tính' };
}

/** The teacher's payout settings (GachaEconomy.CoinRates on the server). Practice values are percent of the quest total. */
export interface CoinRates { base: number; perCorrect: number; practice1: number; practice2: number; practice3: number }
export const DEFAULT_COIN_RATES: CoinRates = { base: 60, perCorrect: 5, practice1: 80, practice2: 50, practice3: 25 };

export interface CoinLine { label: string; amount: number; note?: string }

/** Correct answers and the longest run of them, counted the way the server pays. */
export function answerRuns(answers: readonly { isCorrect: boolean }[]): { correct: number; streak: number } {
  let correct = 0, run = 0, streak = 0;
  for (const a of answers) {
    if (a.isCorrect) { correct += 1; run += 1; streak = Math.max(streak, run); } else run = 0;
  }
  return { correct, streak };
}

/**
 * Where a battle's coins came from: the base for finishing (less when under half the answers are right), a rate per correct answer, bonuses for 5/10/15/20 in a row,
 * and for a practice run a percent of the quest total. Mirrors GachaEconomy on the server; if the rows do not add up
 * to what the server paid, only the paid total is returned so the table never lies.
 */
export function coinsBreakdown(reward: CoinsReward | null | undefined, answers: readonly { isCorrect: boolean }[] | undefined, rates: CoinRates = DEFAULT_COIN_RATES): { lines: CoinLine[]; total: number; exact: boolean } {
  const total = reward?.coins ?? 0;
  if (!reward || !answers || answers.length === 0) return { lines: [], total, exact: false };
  const { correct, streak } = answerRuns(answers);
  const base = Math.round(rates.base * Math.min(1, (2 * correct) / answers.length));
  const lines: CoinLine[] = [{ label: 'Hoàn thành bài', amount: base, note: base < rates.base ? 'đúng dưới một nửa nên được ít hơn' : undefined }];
  lines.push({ label: `Trả lời đúng ${correct}/${answers.length} câu`, amount: rates.perCorrect * correct, note: `${rates.perCorrect} coin mỗi câu` });
  for (const [need, bonus] of [[5, 5], [10, 10], [15, 15], [20, 25]] as const) {
    if (streak >= need) lines.push({ label: `Chuỗi ${need} câu đúng liên tiếp`, amount: bonus });
  }
  const quest = lines.reduce((s, l) => s + l.amount, 0);
  let computed = quest;
  if (reward.attemptNo > 0) {
    const percent = [rates.practice1, rates.practice2, rates.practice3][reward.attemptNo - 1] ?? 0;
    computed = Math.round(quest * percent / 100);
    lines.push({ label: `Luyện tập lần ${reward.attemptNo} hôm nay`, amount: computed - quest, note: percent > 0 ? `nhận ${percent}% coin của bài` : 'hết lượt nhận coin' });
  }
  return computed === total ? { lines, total, exact: true } : { lines: [], total, exact: false };
}
