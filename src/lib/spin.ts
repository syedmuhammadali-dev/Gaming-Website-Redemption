import { randomInt } from "node:crypto";

export type SpinOutcomeOption = { label: string; points: number; weight: number };

/** Weighted pick using a cryptographically secure RNG; the client never influences the result. */
export function pickOutcome<T extends SpinOutcomeOption>(outcomes: T[], random: (max: number) => number = randomInt): T {
  const total = outcomes.reduce((sum, outcome) => sum + outcome.weight, 0);
  if (outcomes.length === 0 || total <= 0) throw new Error("No spin outcomes are configured.");
  let roll = random(total);
  for (const outcome of outcomes) {
    if (roll < outcome.weight) return outcome;
    roll -= outcome.weight;
  }
  return outcomes[outcomes.length - 1];
}
