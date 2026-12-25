const QUESTION_CANDIDATES = 24;
export const QUESTION_COUNT = 10;
export const MAX_SCORE = 100;
const questionsPerAnswer = QUESTION_COUNT / 2;
const averageItemPoints = MAX_SCORE / QUESTION_COUNT;
const minimumItemPoints = 5;

function questionWeights(id, counters) {
  const count = counters[id + ":total"] ?? 0;
  const accuracy = ((counters[id + ":correct"] ?? 0) + 4) / (count + 8);
  const middle = 1 - 2 * Math.abs(accuracy - 0.5);
  const novice = ((counters[id + ":noviceCorrect"] ?? 0) + 3) / ((counters[id + ":novice"] ?? 0) + 6);
  const expert = ((counters[id + ":expertCorrect"] ?? 0) + 3) / ((counters[id + ":expert"] ?? 0) + 6);
  const discrimination = Math.max(0, expert - novice);
  const learned = 0.45 + 1.1 * (1 - accuracy) + 1.8 * discrimination;
  return {
    id,
    weight: 1 + count / (count + 20) * (middle + 2 * discrimination),
    scoreWeight: 1 + count / (count + 16) * (learned - 1),
  };
}

export function calibrateQuestions(questions, locale, counters) {
  const yes = [];
  const no = [];
  for (const question of questions) {
    if (typeof question.text[locale] !== "string") continue;
    (question.inmu ? yes : no).push(questionWeights(question.id, counters));
  }
  let squaredDeviation = 0;
  for (const pool of [yes, no]) {
    if (pool.length < questionsPerAnswer) throw new Error("Not enough questions for locale " + locale);
    const mean = pool.reduce((sum, item) => sum + item.scoreWeight, 0) / pool.length;
    for (const item of pool) {
      item.baseline = minimumItemPoints + (averageItemPoints - minimumItemPoints) * (item.scoreWeight / mean);
      // Treat floating-point noise around whole points as an exact integer.
      const rounded = Math.round(item.baseline);
      if (Math.abs(item.baseline - rounded) < 1e-9) item.baseline = rounded;
      item.floor = Math.floor(item.baseline);
      item.ceil = Math.ceil(item.baseline);
      squaredDeviation += (item.baseline - averageItemPoints) ** 2;
    }
  }
  return { yes, no, bankSpread: Math.sqrt(squaredDeviation / (yes.length + no.length)) };
}

function drawFromPool(source, items) {
  const pool = [...source];
  let total = pool.reduce((sum, item) => sum + item.weight, 0);
  for (let count = 0; count < questionsPerAnswer; count++) {
    let index;
    if (Math.random() < 0.3) {
      index = Math.floor(Math.random() * pool.length);
    } else {
      let draw = Math.random() * total;
      index = 0;
      while (index < pool.length - 1 && (draw -= pool[index].weight) >= 0) index++;
    }
    const item = pool[index];
    items.push(item);
    total -= item.weight;
    pool[index] = pool[pool.length - 1];
    pool.pop();
  }
}

function drawCandidate(yes, no) {
  const items = [];
  drawFromPool(yes, items);
  drawFromPool(no, items);
  return items;
}

function candidateQuality(items, bankSpread) {
  let deviation = 0;
  let squaredDeviation = 0;
  let floorTotal = 0;
  let ceilTotal = 0;
  for (const item of items) {
    const delta = item.baseline - averageItemPoints;
    deviation += delta;
    squaredDeviation += delta * delta;
    floorTotal += item.floor;
    ceilTotal += item.ceil;
  }
  const variance = squaredDeviation / QUESTION_COUNT - (deviation / QUESTION_COUNT) ** 2;
  const spread = Math.sqrt(Math.max(0, variance));
  return {
    roundingGap: Math.max(floorTotal - MAX_SCORE, MAX_SCORE - ceilTotal, 0),
    cost: Math.abs(deviation) + 0.35 * Math.abs(spread - bankSpread),
  };
}

function isBetterCandidate(quality, best) {
  if (quality.roundingGap !== best.roundingGap) return quality.roundingGap < best.roundingGap;
  return quality.cost < best.cost - 1e-9;
}

function improveRounding(items, quality, yes, no, bankSpread) {
  // If every sampled sheet needs extra point changes, try same-answer swaps first.
  for (let step = 0; step < QUESTION_COUNT && quality.roundingGap > 0; step++) {
    let bestSwap;
    for (let index = 0; index < items.length; index++) {
      const original = items[index];
      const pool = index < questionsPerAnswer ? yes : no;
      for (const replacement of pool) {
        if (items.includes(replacement)) continue;
        items[index] = replacement;
        const next = candidateQuality(items, bankSpread);
        items[index] = original;
        if (isBetterCandidate(next, quality)) {
          quality = next;
          bestSwap = { index, replacement };
        }
      }
    }
    if (!bestSwap) break;
    items[bestSwap.index] = bestSwap.replacement;
  }
}

function apportionPoints(items) {
  const points = items.map((item) => Math.round(item.baseline));
  let remaining = MAX_SCORE - points.reduce((sum, value) => sum + value, 0);
  if (remaining === 0) return points;
  const direction = Math.sign(remaining);
  const order = items
    .map((item, index) => ({ index, priority: direction * (item.baseline - points[index]) }))
    .sort((left, right) => right.priority - left.priority);
  // Use the closest rounding first. Additional passes cover sheets that cannot reach 100
  // using floor and ceil alone, while keeping the five-point minimum.
  while (remaining !== 0) {
    for (const { index } of order) {
      if (direction < 0 && points[index] === minimumItemPoints) continue;
      points[index] += direction;
      remaining -= direction;
      if (remaining === 0) break;
    }
  }
  return points;
}

export function buildQuiz({ yes, no, bankSpread }) {
  let items = drawCandidate(yes, no);
  if (bankSpread > 0) {
    let best = candidateQuality(items, bankSpread);
    for (let attempt = 1; attempt < QUESTION_CANDIDATES; attempt++) {
      const candidate = drawCandidate(yes, no);
      const quality = candidateQuality(candidate, bankSpread);
      if (isBetterCandidate(quality, best)) {
        items = candidate;
        best = quality;
      }
    }
    improveRounding(items, best, yes, no, bankSpread);
  }
  for (let index = items.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [items[index], items[swap]] = [items[swap], items[index]];
  }
  return { ids: items.map((item) => item.id), points: apportionPoints(items) };
}

export function questionPrompt(question, locale) {
  const prompt = { text: question.text[locale] };
  if (locale === "ja") return prompt;

  const originalLocale = question.sourceLocale ?? "ja";
  const original = question.text[originalLocale];
  const japanese = question.text.ja;
  if (original && original !== prompt.text) prompt.original = original;
  if (japanese && japanese !== original && japanese !== prompt.text) prompt.japanese = japanese;
  if (prompt.japanese || (originalLocale === "ja" && prompt.original)) {
    if (question.kana) prompt.kana = question.kana;
    if (question.romaji) prompt.romaji = question.romaji;
  }
  return prompt;
}

export function reviewQuestion(question, locale, answer, points) {
  const explanation = question.explanation[locale] ?? question.explanation.en;
  return {
    ...questionPrompt(question, locale),
    answer,
    points,
    inmu: question.inmu,
    explanation: typeof explanation === "string" && explanation.trim() ? explanation : question.origin,
  };
}
