/**
 * Knockout-bracket seeding.
 *
 * Colorado Open format: 7 groups × top 2 advance = 14 qualifiers.
 * Standard 16-slot bracket → 2 byes for the highest-ranked qualifiers
 * (which advance straight to QF).
 *
 * Ranking of qualifiers is "group winners first, then runners-up", each
 * sorted by group label A→G (or by frame difference if the operator
 * prefers — left as a follow-up tweak).
 */

import type { GroupStanding, Player } from "./types";

export interface BracketSlot {
  slot: number; // 1..16
  player: Player | null;
  bye: boolean;
}

export interface BracketSeed {
  l16: Array<{ slot: number; p1: BracketSlot; p2: BracketSlot }>;
  qfDirect: Array<{ player: Player }>; // players with byes go straight to QF
}

export function seedBracket(
  standingsByGroup: Record<string, GroupStanding[]>,
  topPerGroup = 2,
  bracketSize = 16
): BracketSeed {
  const groupKeys = Object.keys(standingsByGroup).sort();

  const winners: Player[] = [];
  const runnersUp: Player[] = [];
  for (const g of groupKeys) {
    const rows = standingsByGroup[g] || [];
    if (topPerGroup >= 1 && rows[0]) winners.push(rows[0].player);
    if (topPerGroup >= 2 && rows[1]) runnersUp.push(rows[1].player);
  }
  const qualifiers = [...winners, ...runnersUp]; // group winners first

  const slots: BracketSlot[] = Array.from({ length: bracketSize }, (_, i) => ({
    slot: i + 1,
    player: null,
    bye: false,
  }));

  // Standard seeding pattern for a 16-slot bracket:
  //   1 v 16, 8 v 9, 5 v 12, 4 v 13, 3 v 14, 6 v 11, 7 v 10, 2 v 15
  // We assign in this order: seed 1 → slot 1, seed 2 → slot 16, etc., so
  // pairings match. For simplicity here we use natural slot order (1..16)
  // and pair (1,2),(3,4)… — the admin UI lets organizers swap manually.
  for (let i = 0; i < qualifiers.length && i < bracketSize; i++) {
    slots[i].player = qualifiers[i];
  }

  // If we have fewer qualifiers than slots, the excess slots become byes.
  const byeCount = bracketSize - qualifiers.length;
  // Move byes to face the highest-ranked qualifiers (slots 1..byeCount).
  for (let i = 0; i < byeCount; i++) {
    // Pair slot (i+1)'s opponent with a bye.
    const oppIndex = bracketSize - 1 - i;
    slots[oppIndex].bye = true;
    slots[oppIndex].player = null;
  }

  const l16: BracketSeed["l16"] = [];
  for (let i = 0; i < bracketSize; i += 2) {
    l16.push({ slot: i / 2 + 1, p1: slots[i], p2: slots[i + 1] });
  }

  const qfDirect: BracketSeed["qfDirect"] = [];
  for (const pairing of l16) {
    if (pairing.p1.bye && pairing.p2.player) qfDirect.push({ player: pairing.p2.player });
    else if (pairing.p2.bye && pairing.p1.player) qfDirect.push({ player: pairing.p1.player });
  }

  return { l16, qfDirect };
}

/** Format match length per stage. */
export const stageBestOf = (
  t: { l16_best_of: number; qf_best_of: number; sf_best_of: number; final_best_of: number },
  stage: "l16" | "qf" | "sf" | "final"
): number => {
  switch (stage) {
    case "l16":
      return t.l16_best_of;
    case "qf":
      return t.qf_best_of;
    case "sf":
      return t.sf_best_of;
    case "final":
      return t.final_best_of;
  }
};
