import {
  bank,
  obj,
  keys,
  mean,
  drives,
  secondary,
  profiles,
  motiveFit,
  pairs,
  rank,
  motives,
  K,
} from './questions.js';

function evaluate(rows) {
  const evidence = rows.map(([id, i]) => bank[id].answers[i]),
    w = (a) => a.reliability;
  const samples = obj(keys, (k) => evidence.filter((a) => k in a.evidence));
  // Center unequal signal frequencies using simulated uniform choices.
  const baseline = [
    0.663, 0.578, 0.664, 0.642, 0.603, 0.597, 0.661, 0.579, 0.534, 0.73, 0.526, 0.536,
  ];
  const d = obj(keys, (k, i) =>
    samples[k].length
      ? Math.max(
          0,
          Math.min(
            1,
            0.6 -
              baseline[i] +
              (0.54 + samples[k].reduce((s, a) => s + w(a) * a.evidence[k], 0)) /
                (1 + samples[k].reduce((s, a) => s + w(a), 0)),
          ),
        )
      : 0.6,
  );
  const spread = obj(keys, (k) => mean([0, ...samples[k].map((a) => (a.evidence[k] - d[k]) ** 2)]));
  const avg = (code) => mean([...code].map((k) => d[k]));
  const m = drives.map(
    (pair, i) =>
      0.45 * avg(pair) +
      (0.55 * evidence.reduce((s, a) => s + w(a) * a.motivations[i], 0)) /
        (evidence.reduce((s, a) => s + w(a), 0) || 1),
  );
  const derived = obj(Object.keys(secondary), (k) => avg(secondary[k]));
  // Equal-weighted house evidence: no house-specific prior, bonus, or quota.
  const support = profiles.map((code) =>
    mean([...code].map((k) => Math.min(1, samples[k].length / 4))),
  );
  const houseValues = profiles.map((code) => mean([...code].map((k) => d[k])));
  const motiveValues = motiveFit.map((indices) => mean(indices.map((i) => m[i])));
  const pairValues = pairs.map((pair) => mean(pair.map(([a, b]) => d[a] * d[b])));
  const affinity = houseValues.map(
    (v, h) => 0.72 * v + 0.18 * motiveValues[h] + 0.1 * pairValues[h],
  );
  const order = [0, 1, 2, 3].sort(
    (a, b) => affinity[b] - affinity[a] || support[b] - support[a] || a - b,
  );
  const [h, other] = order,
    gap = affinity[h] - affinity[other],
    quality = support[h];
  return {
    h,
    other,
    d,
    m,
    derived,
    samples,
    spread,
    gap,
    affinity,
    quality,
    top: rank(keys, (k) => d[k]),
    reasons: rank(motives, (k) => m[motives.indexOf(k)]),
    confidence:
      gap > 0.044 && quality > 0.8
        ? 'Strongly expressed'
        : gap > 0.018 && quality > 0.6
          ? 'Clearly expressed'
          : 'Subtly expressed',
  };
}
function nextHouse(rows) {
  if (!rows.length) return 2;
  const { samples, spread, h, other, gap, quality } = evaluate(rows),
    n = rows.length,
    used = rows.map((r) => r[0]);
  if (n >= 20) return null;
  // At least 12 questions; continue only when the result remains uncertain.
  if (n >= 12 && gap >= 0.042 && quality >= 0.72 && K.every((k) => samples[k].length >= 2))
    return null;
  const contrast = (k) =>
    Math.abs((profiles[h].includes(k) ? 1 : 0) - (profiles[other].includes(k) ? 1 : 0));
  const need = (k) =>
    3 / (1 + samples[k].length) + spread[k] * 2 + (n >= 12 && gap < 0.042 ? contrast(k) * 0.28 : 0);
  const score = (q) => {
    if (q.trigger) {
      let hits = rows.filter(([id, i]) => bank[id].answers[i].followups.includes(q.trigger)).length;
      if (
        n < 5 ||
        hits < 2 ||
        bank[used.at(-1)].trigger ||
        used.filter((id) => bank[id].trigger).length >= 4
      )
        return -1;
      return 10 + hits + spread[q.trigger];
    }
    return (
      q.priority *
      mean(
        q.answers.map(
          (a) => a.reliability * [...a.code].reduce((s, k) => s + need(k) * a.evidence[k], 0),
        ),
      )
    );
  };
  return rank(
    bank.filter((q) => !used.includes(q.id)),
    score,
  )[0].id;
}
// Independent guardian model. Each response locates a point along four axes:
// attachment vs solitude, direct protection vs observation, calm vs play, endurance vs change.

export { nextHouse, evaluate };
