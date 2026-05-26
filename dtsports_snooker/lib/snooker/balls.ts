/**
 * Snooker ball values and metadata.
 * Reds are worth 1; the six colors range from yellow (2) through black (7).
 * For fouls the minimum value is 4 — fouling on a ball of value < 4 still
 * gives the opponent 4 points (e.g. a red foul = 4).
 */

export type BallId = "red" | "yellow" | "green" | "brown" | "blue" | "pink" | "black";

export interface Ball {
  id: BallId;
  value: number;
  label: string;
  /** Hex color used for the on-screen button and overlay chips. */
  hex: string;
  /** Text color that pairs with hex. */
  textHex: string;
}

export const BALLS: Ball[] = [
  { id: "red",    value: 1, label: "Red",    hex: "#D7263D", textHex: "#FFFFFF" },
  { id: "yellow", value: 2, label: "Yellow", hex: "#F2C233", textHex: "#1A1A1A" },
  { id: "green",  value: 3, label: "Green",  hex: "#2E7D32", textHex: "#FFFFFF" },
  { id: "brown",  value: 4, label: "Brown",  hex: "#7B4B2A", textHex: "#FFFFFF" },
  { id: "blue",   value: 5, label: "Blue",   hex: "#1F6FEB", textHex: "#FFFFFF" },
  { id: "pink",   value: 6, label: "Pink",   hex: "#E879A8", textHex: "#1A1A1A" },
  { id: "black",  value: 7, label: "Black",  hex: "#1A1A1A", textHex: "#FFFFFF" },
];

export const FOUL_VALUES = [4, 5, 6, 7] as const;
export type FoulValue = (typeof FOUL_VALUES)[number];

export function ballByValue(value: number): Ball | undefined {
  return BALLS.find((b) => b.value === value);
}
