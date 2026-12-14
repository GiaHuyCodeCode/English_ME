// Battle simulator: plays thousands of Vocabulary battles with scripted "players" against the REAL rule
// functions (battle-flavor.ts, battle-extras.ts, boss-stages.ts) and reports the grade distribution,
// invariant violations and reward reachability.
//
//   cd ENGLISHTRACKER_NEXTJS
//   node --loader ./src/tests/ts-loader.mjs scripts/battle-sim.mjs [battlesPerCell=1000] [seed=1]
//
// The turn loop mirrors DictationBlock.tsx (hearts, rage, knock-down, revive, parry, streak, stats). It is a model
// of the loop, not the React component: keep it in step when DictationBlock's rules change.
import {
  HERO_MAX_HEARTS, REVIVE_HEARTS, RAGE_MAX,
  heartsAfterHit, rageAfterWrong, rageAfterCorrect, isParryTurn,
  computeBattleGrade, earnBattleTitles, rollLoot,
} from '../src/components/exercises/vocabulary-blocks/battle-flavor.ts';
import { awardBattleCards, hiddenBossUnlocked, emptyMemory } from '../src/components/exercises/vocabulary-blocks/battle-extras.ts';
import { rollRound1BossOrder } from '../src/components/exercises/vocabulary-blocks/boss-stages.ts';

const BATTLES = Number(process.argv[2]) || 1000;
const SEED = Number(process.argv[3]) || 1;

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A player: chance to be right on the first try, chance to fix a wrong word on each retry, how often they
// replay the audio / open the hint, and how often they answer a parry inside the window.
const PLAYERS = [
  { name: 'Hoàn hảo', first: 1.0, retry: 1, replay: 0, hint: 0, parry: 0.9 },
  { name: 'Giỏi (92%)', first: 0.92, retry: 0.95, replay: 0.1, hint: 0, parry: 0.7 },
  { name: 'Khá (82%)', first: 0.82, retry: 0.9, replay: 0.3, hint: 0, parry: 0.6 },
  { name: 'Trung bình (70%)', first: 0.7, retry: 0.85, replay: 0.5, hint: 0.1, parry: 0.5 },
  { name: 'Yếu (50%)', first: 0.5, retry: 0.75, replay: 0.8, hint: 0.2, parry: 0.3 },
  { name: 'Rất yếu (30%)', first: 0.3, retry: 0.7, replay: 1.0, hint: 0.3, parry: 0.2 },
  { name: 'Spam gợi ý (đúng 90%)', first: 0.9, retry: 0.95, replay: 0, hint: 1.0, parry: 0.7 },
  { name: 'Spam nghe lại (82%)', first: 0.82, retry: 0.9, replay: 4, hint: 0, parry: 0.6 },
  { name: 'Nghe mù (đúng 75%)', first: 0.75, retry: 0.85, replay: 0.5, hint: 0, parry: 0.5, blind: true },
  { name: 'Cố tình sai rồi sửa', first: 0.0, retry: 1, replay: 0, hint: 0, parry: 0 },
];
const SIZES = [10, 20, 30];

const violations = new Map();
const violate = (msg) => violations.set(msg, (violations.get(msg) ?? 0) + 1);
const check = (cond, msg) => { if (!cond) violate(msg); };

function playBattle(player, N, rng) {
  const stats = {
    totalWords: N, firstCorrect: 0, maxStreak: 0, replays: 0, hintsUsed: 0,
    knockdowns: 0, totalWrong: 0, parries: 0, weakPointHits: 0, trapBreaks: 0, blindHits: 0, fastestMs: null,
  };
  let hearts = HERO_MAX_HEARTS, rage = 0, streak = 0, knocked = false, wrongRun = 0;
  const stageSize = Math.ceil(N / 3);
  const weak = new Set([0, 1, 2].map((s) => s * stageSize + Math.floor(rng() * Math.min(stageSize, N - s * stageSize))));
  for (let i = 0; i < N; i++) {
    const parryTurn = isParryTurn(i);
    stats.replays += player.replay >= 1 ? player.replay : rng() < player.replay ? 1 : 0;
    if (rng() < player.hint) stats.hintsUsed += 1;
    let attempts = 0;
    for (;;) {
      attempts += 1;
      const right = rng() < (attempts === 1 ? player.first : player.retry);
      if (right) {
        const first = attempts === 1;
        if (knocked) { knocked = false; hearts = REVIVE_HEARTS; }
        if (first) {
          stats.firstCorrect += 1;
          if (player.blind) stats.blindHits += 1;
          if (parryTurn && rng() < player.parry) stats.parries += 1;
          if (weak.has(i)) stats.weakPointHits += 1;
        }
        streak += 1;
        stats.maxStreak = Math.max(stats.maxStreak, streak);
        rage = rageAfterCorrect(rage);
        wrongRun = 0;
        break;
      }
      const step = rageAfterWrong(rage);
      rage = step.rage;
      if (!knocked) {
        hearts = heartsAfterHit(hearts, step.ultimate);
        if (hearts === 0) { knocked = true; stats.knockdowns += 1; }
      }
      stats.totalWrong += 1;
      streak = 0;
      wrongRun += 1;
      check(attempts < 50, 'vòng thử lại không kết thúc');
    }
    check(hearts >= 0 && hearts <= HERO_MAX_HEARTS, 'tim ngoài [0,5]');
    check(rage >= 0 && rage <= RAGE_MAX - 1, 'rage ngoài [0,RAGE_MAX-1]');
  }
  const { grade, points } = computeBattleGrade(stats);
  check(points >= 0 && points <= 100 && Number.isFinite(points), 'điểm hạng ngoài [0,100]');
  return { grade, points, stats, titles: earnBattleTitles(stats) };
}

const pct = (n, d) => ((100 * n) / d).toFixed(0).padStart(3) + '%';
const rng = mulberry32(SEED);
const summary = [];

console.log(`# Bot mô phỏng — ${BATTLES} trận / ô, seed ${SEED}\n`);
console.log('## 1. Phân bố hạng (S / A / B / C), điểm hạng trung bình, số lần bị đánh gục TB\n');
console.log('| Người chơi | Số từ | S | A | B | C | Điểm TB | Gục TB |');
console.log('|---|---|---|---|---|---|---|---|');
for (const player of PLAYERS) {
  for (const N of SIZES) {
    const g = { S: 0, A: 0, B: 0, C: 0 };
    let pts = 0, kd = 0;
    for (let b = 0; b < BATTLES; b++) {
      const r = playBattle(player, N, rng);
      g[r.grade] += 1; pts += r.points; kd += r.stats.knockdowns;
    }
    summary.push({ player, N, g });
    console.log(`| ${player.name} | ${N} | ${pct(g.S, BATTLES)} | ${pct(g.A, BATTLES)} | ${pct(g.B, BATTLES)} | ${pct(g.C, BATTLES)} | ${(pts / BATTLES).toFixed(1)} | ${(kd / BATTLES).toFixed(2)} |`);
  }
}

// Does the hint button cost anything? Same player, hints on vs off.
console.log('\n## 2. Gợi ý và nghe lại có ảnh hưởng hạng không? (điểm TB, 20 từ, cùng độ đúng 90%)\n');
const probe = (extra) => {
  let pts = 0;
  for (let b = 0; b < BATTLES; b++) pts += playBattle({ name: 'x', first: 0.9, retry: 0.95, replay: 0, hint: 0, parry: 0.7, ...extra }, 20, rng).points;
  return pts / BATTLES;
};
const base = probe({}), hint = probe({ hint: 1 }), replay = probe({ replay: 4 });
console.log(`- Không gợi ý, không nghe lại: ${base.toFixed(1)}`);
console.log(`- Bật gợi ý mọi từ: ${hint.toFixed(1)} (chênh ${(hint - base).toFixed(1)})`);
console.log(`- Nghe lại 4 lần mỗi từ: ${replay.toFixed(1)} (chênh ${(replay - base).toFixed(1)})`);

// How far does being knocked down cost? Same accuracy, penalty visible in points.
console.log('\n## 3. Phần thưởng: bao nhiêu trận để mở boss ẩn (đủ 8 thẻ)? (30 từ, 3 boss/trận, trần 300 trận)\n');
console.log('| Người chơi | Trận TB để đủ 8 thẻ | Không bao giờ đủ trong 300 trận | Trận hạng S hoặc A |');
console.log('|---|---|---|---|');
for (const player of PLAYERS) {
  let total = 0, never = 0, runs = 200, sa = 0, played = 0;
  for (let r = 0; r < runs; r++) {
    let memory = emptyMemory(), n = 0;
    while (!hiddenBossUnlocked(memory) && n < 300) {
      n += 1;
      const res = playBattle(player, 30, rng);
      const bosses = rollRound1BossOrder(rng).slice(0, 3);
      memory = awardBattleCards(memory, res.grade, bosses).memory;
      played += 1; if (res.grade === 'S' || res.grade === 'A') sa += 1;
    }
    if (!hiddenBossUnlocked(memory)) never += 1; else total += n;
  }
  const done = runs - never;
  console.log(`| ${player.name} | ${done ? (total / done).toFixed(1) : '—'} | ${pct(never, runs)} | ${pct(sa, played)} |`);
}

console.log('\n## 4. Vi phạm bất biến\n');
if (violations.size === 0) console.log('Không có vi phạm: tim ∈ [0,5], rage ∈ [0,2], điểm hạng ∈ [0,100], vòng thử lại luôn kết thúc.');
else for (const [m, c] of violations) console.log(`- ${m}: ${c} lần`);

// Loot: does a worse grade ever beat a better one? (rarity share by grade)
console.log('\n## 5. Tỉ lệ rơi hào quang theo hạng (10.000 lần mở rương)\n');
console.log('| Hạng | Huyền thoại | Sử thi | Hiếm | Thường |');
console.log('|---|---|---|---|---|');
for (const grade of ['S', 'A', 'B', 'C']) {
  const c = { legendary: 0, epic: 0, rare: 0, common: 0 };
  for (let i = 0; i < 10000; i++) c[rollLoot(grade, rng()).rarity] += 1;
  console.log(`| ${grade} | ${pct(c.legendary, 10000)} | ${pct(c.epic, 10000)} | ${pct(c.rare, 10000)} | ${pct(c.common, 10000)} |`);
}
