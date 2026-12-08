import { describe, expect, it } from 'vitest';
import labeledMessages from '../../tests/fixtures/labeled-messages.json';
import { analyzeMessage } from './detector';

interface LabeledExample {
  readonly id: string;
  readonly label: 'scam' | 'legit';
  readonly text: string;
}

describe('Labeled message benchmark (54 messages)', () => {
  it('achieves >= 90% accuracy with low false-positive rate and reports precision/recall', () => {
    const dataset = labeledMessages as readonly LabeledExample[];
    expect(dataset.length).toBeGreaterThanOrEqual(50);

    let tp = 0;
    let fp = 0;
    let tn = 0;
    let fn = 0;
    const misclassified: string[] = [];

    for (const item of dataset) {
      const result = analyzeMessage(item.text);
      // Flagged as risky when verdict is Suspicious or Likely Scam
      const predictedScam = result.verdict !== 'Safe';
      const actualScam = item.label === 'scam';

      if (predictedScam && actualScam) tp += 1;
      else if (predictedScam && !actualScam) {
        fp += 1;
        misclassified.push(`${item.id}(FP score=${result.score})`);
      } else if (!predictedScam && !actualScam) tn += 1;
      else {
        fn += 1;
        misclassified.push(`${item.id}(FN score=${result.score})`);
      }
    }

    const total = dataset.length;
    const accuracy = (tp + tn) / total;
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;

    console.log(
      `[Benchmark] Total=${total} TP=${tp} FP=${fp} TN=${tn} FN=${fn} | Accuracy=${(
        accuracy * 100
      ).toFixed(1)}% Precision=${(precision * 100).toFixed(1)}% Recall=${(recall * 100).toFixed(
        1
      )}% FPR=${(fpr * 100).toFixed(1)}%` +
        (misclassified.length > 0 ? ` | Misclassified: ${misclassified.join(', ')}` : '')
    );

    expect(accuracy).toBeGreaterThanOrEqual(0.9);
    expect(fpr).toBeLessThanOrEqual(0.1);
  });
});
