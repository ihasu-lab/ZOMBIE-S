import { DiagnosisAnswers, ScenarioKey } from "@/types/diagnosis";

export const ANSWERS_STORAGE_KEY = "zsi_answers_v1";
export const SCENARIO_STORAGE_KEY = "zsi_scenario_v1";

export const DEFAULT_ANSWERS: DiagnosisAnswers = {
  body: { heightCm: 170, weightKg: 65 },
  liteSingle: {},
  liteMulti: {},
  extendedSingle: {},
  extendedMulti: {},
  moralChoices: {},
};

const VALID_SCENARIOS: ScenarioKey[] = ["walking", "running"];

function normalizeAnswers(raw: unknown): DiagnosisAnswers {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_ANSWERS };
  const obj = raw as Partial<DiagnosisAnswers>;
  const body =
    obj.body && typeof obj.body === "object"
      ? {
          heightCm:
            typeof obj.body.heightCm === "number" && Number.isFinite(obj.body.heightCm)
              ? obj.body.heightCm
              : DEFAULT_ANSWERS.body.heightCm,
          weightKg:
            typeof obj.body.weightKg === "number" && Number.isFinite(obj.body.weightKg)
              ? obj.body.weightKg
              : DEFAULT_ANSWERS.body.weightKg,
        }
      : { ...DEFAULT_ANSWERS.body };

  return {
    body,
    liteSingle:
      obj.liteSingle && typeof obj.liteSingle === "object" ? { ...obj.liteSingle } : {},
    liteMulti:
      obj.liteMulti && typeof obj.liteMulti === "object" ? { ...obj.liteMulti } : {},
    extendedSingle:
      obj.extendedSingle && typeof obj.extendedSingle === "object"
        ? { ...obj.extendedSingle }
        : {},
    extendedMulti:
      obj.extendedMulti && typeof obj.extendedMulti === "object"
        ? { ...obj.extendedMulti }
        : {},
    moralChoices:
      obj.moralChoices && typeof obj.moralChoices === "object"
        ? { ...obj.moralChoices }
        : {},
  };
}

export function loadStoredAnswers(): DiagnosisAnswers {
  if (typeof window === "undefined") return { ...DEFAULT_ANSWERS };
  try {
    const raw = window.localStorage.getItem(ANSWERS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ANSWERS };
    return normalizeAnswers(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_ANSWERS };
  }
}

export function saveStoredAnswers(answers: DiagnosisAnswers): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
  } catch {
    // ignore storage quota errors
  }
}

export function loadStoredScenario(): ScenarioKey {
  if (typeof window === "undefined") return "walking";
  try {
    const raw = window.localStorage.getItem(SCENARIO_STORAGE_KEY);
    if (raw && VALID_SCENARIOS.includes(raw as ScenarioKey)) {
      return raw as ScenarioKey;
    }
    return "walking";
  } catch {
    return "walking";
  }
}

export function saveStoredScenario(scenario: ScenarioKey): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SCENARIO_STORAGE_KEY, scenario);
  } catch {
    // ignore storage quota errors
  }
}

export function clearStoredDiagnosis(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ANSWERS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasStoredLiteAnswers(answers: DiagnosisAnswers): boolean {
  return (
    Object.keys(answers.liteSingle).length > 0 ||
    Object.keys(answers.liteMulti).length > 0
  );
}
