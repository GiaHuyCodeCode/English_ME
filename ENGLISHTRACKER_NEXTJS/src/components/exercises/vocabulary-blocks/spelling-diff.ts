export function spellingDiff(answer: string, word: string) {
  const student = Array.from(answer);
  const target = Array.from(word);
  const matches = (i: number, j: number) => student[i].toLowerCase() === target[j].toLowerCase();
  const distances = Array.from({ length: student.length + 1 }, () => Array<number>(target.length + 1).fill(0));

  for (let i = student.length; i >= 0; i--) {
    for (let j = target.length; j >= 0; j--) {
      distances[i][j] = i === student.length ? target.length - j
        : j === target.length ? student.length - i
        : matches(i, j) ? distances[i + 1][j + 1]
        : 1 + Math.min(distances[i + 1][j], distances[i][j + 1], distances[i + 1][j + 1]);
    }
  }

  const tokens = [];
  let i = 0;
  let j = 0;
  while (i < student.length || j < target.length) {
    if (i < student.length && j < target.length &&
      (matches(i, j) || distances[i][j] === 1 + distances[i + 1][j + 1])) {
      tokens.push({ studentChar: student[i], targetChar: target[j], isMatch: matches(i, j) });
      i++;
      j++;
    } else if (i < student.length && distances[i][j] === 1 + distances[i + 1][j]) {
      tokens.push({ studentChar: student[i++], targetChar: '', isMatch: false });
    } else {
      tokens.push({ studentChar: '', targetChar: target[j++], isMatch: false });
    }
  }
  return tokens;
}
