/** In-memory view + rating adjustments when Service Role / UUID DB paths are not used. */

const viewBonus = new Map<string, number>();

type Tally = { positive: number; negative: number };
const ratingTally = new Map<string, Tally>();
const lastVote = new Map<string, 1 | -1>();

function voteKey(videoId: string, actor: string) {
  return `${videoId}::${actor}`;
}

function tallyKey(videoId: string) {
  return videoId;
}

export function devIncrementView(videoId: string) {
  viewBonus.set(videoId, (viewBonus.get(videoId) ?? 0) + 1);
}

export function devGetViewBonus(videoId: string): number {
  return viewBonus.get(videoId) ?? 0;
}

export function devGetRatingTally(
  videoId: string,
  basePositive: number,
  baseNegative: number,
): Tally {
  const t = ratingTally.get(tallyKey(videoId));
  if (!t) return { positive: basePositive, negative: baseNegative };
  return { ...t };
}

/**
 * @param actorId — user id (logged-in) or session id (anonymous)
 */
export function devApplyRating(
  videoId: string,
  basePositive: number,
  baseNegative: number,
  actorId: string,
  next: 1 | -1,
): Tally {
  const k = tallyKey(videoId);
  if (!ratingTally.has(k)) {
    ratingTally.set(k, { positive: basePositive, negative: baseNegative });
  }
  const tally = ratingTally.get(k)!;
  const priorKey = voteKey(videoId, actorId);
  const previous = lastVote.get(priorKey);
  if (previous === 1) tally.positive = Math.max(0, tally.positive - 1);
  if (previous === -1) tally.negative = Math.max(0, tally.negative - 1);
  if (next === 1) tally.positive += 1;
  if (next === -1) tally.negative += 1;
  lastVote.set(priorKey, next);
  return { positive: tally.positive, negative: tally.negative };
}

export function devGetCurrentVote(
  videoId: string,
  actorId: string,
): 1 | -1 | null {
  return lastVote.get(voteKey(videoId, actorId)) ?? null;
}
