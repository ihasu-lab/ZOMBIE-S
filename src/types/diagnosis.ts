export type AxisKey = "PHY" | "MOB" | "SUP" | "TAC";
export type PhaseKey = "28h" | "28d" | "28w";
export type ScenarioKey = "walking" | "running";
export type EthicsTrait = "ruthless" | "balanced" | "altruistic";

export type QuestionKind = "lite" | "extended" | "moral";
export type InputType = "body" | "single" | "multi";

export interface ChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  deltas: Partial<Record<AxisKey, number>>;
  tags?: string[];
}

export interface MoralChoiceOption extends ChoiceOption {
  ruthlessDelta: number;
}

export interface QuestionDef {
  id: string;
  kind: QuestionKind;
  category: string;
  prompt: string;
  inputType: InputType;
  options?: ChoiceOption[];
}

export interface MoralQuestionDef extends Omit<QuestionDef, "options" | "kind"> {
  kind: "moral";
  options: MoralChoiceOption[];
}

export interface BodyMetrics {
  heightCm: number;
  weightKg: number;
}

export interface DiagnosisAnswers {
  body: BodyMetrics;
  liteSingle: Record<string, string>;
  liteMulti: Record<string, string[]>;
  extendedSingle: Record<string, string>;
  extendedMulti: Record<string, string[]>;
  moralChoices: Record<string, string>;
}

export interface ScenarioConfig {
  key: ScenarioKey;
  label: string;
  badge: string;
  description: string;
  axisWeights: Record<AxisKey, number>;
  phaseDecay: Record<PhaseKey, number>;
}

export interface AffiliateItem {
  id: string;
  kind: "gear" | "media";
  axis: AxisKey;
  phase: PhaseKey;
  title: string;
  searchQuery: string;
  pitch: string;
  jokeBonusDays: number;
}

export interface PhaseResult {
  phase: PhaseKey;
  label: string;
  survivalRate: number; // 0-100
  eventSummary: string;
  causeOfDeath: string;
}

export interface DiagnosisOutput {
  scenario: ScenarioKey;
  finalScore: number; // 0-100
  extendedDeltaClamped: number; // -25 to +25
  answeredExtendedCount: number;
  answeredMoralCount: number;
  ruthlessScore: number;
  ethicsTrait: EthicsTrait;
  titleBadge: string;
  estimatedDays: number;
  axisScores: Record<AxisKey, number>;
  weakestAxes: AxisKey[];
  worstPhase: PhaseKey;
  phases: PhaseResult[];
  recommendations: AffiliateItem[];
}

export interface PhaseNarrativeText {
  eventSummary: string;
  causeOfDeath: string;
}

export interface NarrativeRequestPayload {
  scenario: ScenarioKey;
  finalScore: number;
  axisScores: Record<AxisKey, number>;
  weakestAxes: AxisKey[];
  worstPhase: PhaseKey;
  ethicsTrait: EthicsTrait;
  answeredExtendedCount: number;
  answeredMoralCount: number;
  phaseRates: Record<PhaseKey, number>;
  moralSummary?: string[];
}

export type NarrativeSource = "ai" | "cache" | "fallback";

export interface NarrativeResponsePayload {
  source: NarrativeSource;
  cacheKey: string;
  model?: string;
  phases: Record<PhaseKey, PhaseNarrativeText>;
}
