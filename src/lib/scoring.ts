import {
  AFFILIATE_CATALOG,
  EXTENDED_QUESTIONS,
  LITE_QUESTIONS,
  MORAL_EXTREME_QUESTIONS,
  PHASES,
  PHASE_TEMPLATES_HOME,
  SCENARIOS,
} from "@/data/diagnosis-data";
import {
  AffiliateItem,
  AxisKey,
  DiagnosisAnswers,
  DiagnosisOutput,
  EthicsTrait,
  PhaseResult,
  ScenarioKey,
} from "@/types/diagnosis";

const AXES: AxisKey[] = ["PHY", "MOB", "SUP", "TAC"];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function calcBodyDelta(heightCm: number, weightKg: number): number {
  if (!heightCm || !weightKg) return 0;
  const h = heightCm / 100;
  const bmi = weightKg / (h * h);
  if (bmi >= 19.5 && bmi <= 24.5) return 6;
  if (bmi < 17.5) return -7;
  if (bmi > 30) return -10;
  if (bmi > 26) return -4;
  return 0;
}

export function evaluateMoralLayer(moralChoices: Record<string, string>) {
  let ruthlessScore = 0;
  let answeredMoralCount = 0;
  const moralDeltas: Record<AxisKey, number> = { PHY: 0, MOB: 0, SUP: 0, TAC: 0 };

  for (const q of MORAL_EXTREME_QUESTIONS) {
    const picked = q.options.find((o) => o.id === moralChoices[q.id]);
    if (!picked) continue;
    answeredMoralCount += 1;
    ruthlessScore += picked.ruthlessDelta;
    for (const ax of AXES) moralDeltas[ax] += picked.deltas[ax] ?? 0;
  }

  const ethicsTrait: EthicsTrait =
    ruthlessScore >= 4 ? "ruthless" : ruthlessScore <= -4 ? "altruistic" : "balanced";

  return { ruthlessScore, answeredMoralCount, ethicsTrait, moralDeltas };
}

export function resolveTitleBadge(params: {
  finalScore: number;
  ethicsTrait: EthicsTrait;
  answeredExtendedCount: number;
  answeredMoralCount: number;
  week28Rate: number;
}): string {
  const { finalScore, ethicsTrait, answeredExtendedCount, answeredMoralCount, week28Rate } =
    params;
  const depthBonus = (answeredExtendedCount >= 6 ? 1 : 0) + (answeredMoralCount >= 4 ? 1 : 0);
  const effectiveScore = finalScore + depthBonus * 6;

  if (week28Rate >= 70 && ethicsTrait === "ruthless") return "冷徹なラストマン・スタンディング";
  if (week28Rate >= 70 && ethicsTrait === "altruistic") return "集落を束ねる生還者";
  if (effectiveScore >= 75 && answeredExtendedCount >= 6) return "フル装備の現場指揮官";
  if (effectiveScore >= 55 && ethicsTrait === "ruthless") return "孤高のリアリスト";
  if (effectiveScore >= 55 && ethicsTrait === "altruistic") return "頼れるリーダー枠";
  if (effectiveScore >= 55) return "しぶとい生存者";
  if (ethicsTrait === "ruthless" && answeredMoralCount >= 4) return "覚悟だけ先走る一匹狼";
  if (ethicsTrait === "altruistic") return "情に殉じる前衛";
  return "初動で息が切れるモブ";
}

export function calculateDiagnosis(
  answers: DiagnosisAnswers,
  scenario: ScenarioKey = "walking"
): DiagnosisOutput {
  const cfg = SCENARIOS[scenario];
  const raw: Record<AxisKey, number> = {
    PHY: calcBodyDelta(answers.body.heightCm, answers.body.weightKg),
    MOB: 0,
    SUP: 0,
    TAC: 0,
  };

  for (const q of LITE_QUESTIONS) {
    if (q.inputType === "single" && q.options) {
      const picked = q.options.find((o) => o.id === answers.liteSingle[q.id]);
      if (picked) for (const ax of AXES) raw[ax] += picked.deltas[ax] ?? 0;
    } else if (q.inputType === "multi" && q.options) {
      const selectedIds = answers.liteMulti[q.id] ?? [];
      for (const id of selectedIds) {
        const picked = q.options.find((o) => o.id === id);
        if (picked) for (const ax of AXES) raw[ax] += picked.deltas[ax] ?? 0;
      }
    }
  }

  let extRawSum = 0;
  let answeredExtendedCount = 0;
  const extDeltas: Record<AxisKey, number> = { PHY: 0, MOB: 0, SUP: 0, TAC: 0 };

  for (const q of EXTENDED_QUESTIONS) {
    if (q.inputType === "single" && q.options) {
      const picked = q.options.find((o) => o.id === answers.extendedSingle[q.id]);
      if (picked) {
        answeredExtendedCount += 1;
        for (const ax of AXES) {
          const d = picked.deltas[ax] ?? 0;
          extDeltas[ax] += d;
          extRawSum += d;
        }
      }
    }
  }

  const extendedDeltaClamped = clamp(Math.round(extRawSum * 0.45), -25, 25);
  const extScale = extRawSum === 0 ? 0 : extendedDeltaClamped / extRawSum;
  for (const ax of AXES) raw[ax] += extDeltas[ax] * extScale;

  const { ruthlessScore, answeredMoralCount, ethicsTrait, moralDeltas } =
    evaluateMoralLayer(answers.moralChoices ?? {});
  for (const ax of AXES) raw[ax] += moralDeltas[ax] * 0.5;
  const d4Concealed = answers.moralChoices?.d4_amputation === "hide";

  const axisScores: Record<AxisKey, number> = {
    PHY: clamp(Math.round((raw.PHY / 46) * 100), 0, 100),
    MOB: clamp(Math.round((raw.MOB / 58) * 100), 0, 100),
    SUP: clamp(Math.round((raw.SUP / 56) * 100), 0, 100),
    TAC: clamp(Math.round((raw.TAC / 68) * 100), 0, 100),
  };

  const weightSum =
    cfg.axisWeights.PHY + cfg.axisWeights.MOB + cfg.axisWeights.SUP + cfg.axisWeights.TAC;
  const weightedSum =
    axisScores.PHY * cfg.axisWeights.PHY +
    axisScores.MOB * cfg.axisWeights.MOB +
    axisScores.SUP * cfg.axisWeights.SUP +
    axisScores.TAC * cfg.axisWeights.TAC;

  const finalScore = clamp(Math.round(weightedSum / weightSum), 0, 100);

  const sortedAxes = [...AXES].sort((a, b) => axisScores[a] - axisScores[b]);
  const weakestAxes = sortedAxes.slice(0, 2);
  const primaryWeakAxis = weakestAxes[0];

  const phases: PhaseResult[] = PHASES.map((p) => {
    let rate = (finalScore * 0.9 + 10) * cfg.phaseDecay[p.key];
    if (scenario === "running" && p.key === "28h") {
      rate += Math.round((axisScores.PHY - 50) * 0.3);
    }
    if (ethicsTrait === "ruthless") rate += p.key === "28w" ? -6 : 3;
    if (ethicsTrait === "altruistic") rate += p.key === "28w" ? 6 : -3;
    if (d4Concealed && p.key !== "28h") rate -= 10;

    const tpl = PHASE_TEMPLATES_HOME[p.key];
    const axisForDeath: AxisKey =
      scenario === "running" && p.key === "28h" && axisScores.PHY < 50
        ? "PHY"
        : primaryWeakAxis;

    return {
      phase: p.key,
      label: p.label,
      survivalRate: clamp(Math.round(rate), 1, 99),
      eventSummary: tpl.events[scenario],
      causeOfDeath: tpl.deathByScenarioAndAxis[scenario][axisForDeath],
    };
  });

  const week28Rate = phases.find((p) => p.phase === "28w")?.survivalRate ?? 0;
  const worstPhase = [...phases].sort((a, b) => a.survivalRate - b.survivalRate)[0].phase;
  const gear =
    AFFILIATE_CATALOG.find((i) => i.kind === "gear" && weakestAxes.includes(i.axis)) ??
    AFFILIATE_CATALOG[0];
  const media =
    AFFILIATE_CATALOG.find(
      (i) => i.kind === "media" && (i.axis === primaryWeakAxis || i.phase === worstPhase)
    ) ?? AFFILIATE_CATALOG[1];
  const recommendations: AffiliateItem[] = [gear, media];

  const titleBadge = resolveTitleBadge({
    finalScore,
    ethicsTrait,
    answeredExtendedCount,
    answeredMoralCount,
    week28Rate,
  });

  const estimatedDays = clamp(
    Math.round((finalScore / 100) * 196 * ((cfg.phaseDecay["28w"] + 0.5) / 0.9)),
    1,
    196
  );

  return {
    scenario,
    finalScore,
    extendedDeltaClamped,
    answeredExtendedCount,
    answeredMoralCount,
    ruthlessScore,
    ethicsTrait,
    titleBadge,
    estimatedDays,
    axisScores,
    weakestAxes,
    worstPhase,
    phases,
    recommendations,
  };
}
