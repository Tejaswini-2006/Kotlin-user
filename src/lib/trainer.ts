import type { TrainerItem } from '../types';

export interface TrainerAnswerRecord {
  readonly itemId: string;
  readonly guessedScam: boolean;
  readonly correct: boolean;
}

export interface TrainerSummary {
  readonly totalQuestions: number;
  readonly answeredCount: number;
  readonly correctCount: number;
  readonly accuracyPercent: number;
  readonly falsePositives: number;
  readonly missedScams: number;
}

/**
 * Evaluates a single Spot-the-Scam guess.
 */
export function evaluateTrainerGuess(item: TrainerItem, guessedScam: boolean): TrainerAnswerRecord {
  return {
    itemId: item.id,
    guessedScam,
    correct: item.isScam === guessedScam,
  };
}

/**
 * Summarizes overall Spot-the-Scam trainer performance including false positives vs missed scams.
 */
export function computeTrainerSummary(
  items: readonly TrainerItem[],
  answers: readonly TrainerAnswerRecord[]
): TrainerSummary {
  const itemMap = new Map(items.map((i) => [i.id, i]));
  let correctCount = 0;
  let falsePositives = 0;
  let missedScams = 0;

  for (const ans of answers) {
    const item = itemMap.get(ans.itemId);
    if (!item) continue;
    if (ans.correct) {
      correctCount += 1;
    } else if (ans.guessedScam && !item.isScam) {
      falsePositives += 1;
    } else if (!ans.guessedScam && item.isScam) {
      missedScams += 1;
    }
  }

  const answeredCount = answers.length;
  const accuracyPercent = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return {
    totalQuestions: items.length,
    answeredCount,
    correctCount,
    accuracyPercent,
    falsePositives,
    missedScams,
  };
}
