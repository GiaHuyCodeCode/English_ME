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
        : 'Bài này không có coin',
    };
  }
  return { title: walletDelta > 0 ? `+${walletDelta} coin` : 'Coin của bài này đã được tính' };
}
