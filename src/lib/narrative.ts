import { PHASE_TEMPLATES_HOME } from "@/data/diagnosis-data";
import {
  AxisKey,
  NarrativeRequestPayload,
  PhaseKey,
  PhaseNarrativeText,
} from "@/types/diagnosis";

export const NARRATIVE_PROMPT_VERSION = "v3-cause-of-death";
export const NARRATIVE_CACHE_KEY = "zsi_narrative_cache_v3";
const CLIENT_CACHE_LIMIT = 50;

export function roundTo5(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value / 5) * 5;
}

export function buildNarrativeCacheKey(payload: NarrativeRequestPayload): string {
  const hasD3 = (payload.moralSummary ?? []).some((line) => line.startsWith("D3:"));
  const weak1 = payload.weakestAxes[0] ?? "TAC";
  const weak2 = payload.weakestAxes[1] ?? "SUP";
  const parts = [
    NARRATIVE_PROMPT_VERSION,
    payload.scenario,
    `s${roundTo5(payload.finalScore)}`,
    `p${roundTo5(payload.axisScores.PHY)}`,
    `m${roundTo5(payload.axisScores.MOB)}`,
    `u${roundTo5(payload.axisScores.SUP)}`,
    `t${roundTo5(payload.axisScores.TAC)}`,
    `h${roundTo5(payload.phaseRates["28h"])}`,
    `d${roundTo5(payload.phaseRates["28d"])}`,
    `w${roundTo5(payload.phaseRates["28w"])}`,
    `wk${weak1}-${weak2}`,
    `wp${payload.worstPhase}`,
    `et${payload.ethicsTrait}`,
    `d3${hasD3 ? 1 : 0}`,
    `ex${payload.answeredExtendedCount >= 6 ? 1 : 0}`,
    `mo${payload.answeredMoralCount >= 4 ? 1 : 0}`,
  ];
  return parts.join("|");
}

export function buildFallbackNarrative(
  payload: NarrativeRequestPayload
): Record<PhaseKey, PhaseNarrativeText> {
  const primaryWeakAxis: AxisKey = payload.weakestAxes[0] ?? "TAC";
  const keys: PhaseKey[] = ["28h", "28d", "28w"];
  const result = {} as Record<PhaseKey, PhaseNarrativeText>;

  for (const key of keys) {
    const tpl = PHASE_TEMPLATES_HOME[key];
    const axisForDeath: AxisKey =
      payload.scenario === "running" && key === "28h" && payload.axisScores.PHY < 50
        ? "PHY"
        : primaryWeakAxis;
    result[key] = {
      eventSummary: tpl.events[payload.scenario],
      causeOfDeath: tpl.deathByScenarioAndAxis[payload.scenario][axisForDeath],
    };
  }

  return result;
}

export function isValidPhaseNarrativeMap(
  value: unknown
): value is Record<PhaseKey, PhaseNarrativeText> {
  if (!value || typeof value !== "object") return false;
  const obj = value as Record<string, unknown>;
  for (const key of ["28h", "28d", "28w"] as PhaseKey[]) {
    const entry = obj[key];
    if (!entry || typeof entry !== "object") return false;
    const text = entry as Record<string, unknown>;
    if (
      typeof text.eventSummary !== "string" ||
      !text.eventSummary.trim() ||
      typeof text.causeOfDeath !== "string" ||
      !text.causeOfDeath.trim()
    ) {
      return false;
    }
  }
  return true;
}

interface ClientCacheEntry {
  phases: Record<PhaseKey, PhaseNarrativeText>;
  savedAt: number;
}

function readClientCache(): Record<string, ClientCacheEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(NARRATIVE_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, ClientCacheEntry>;
  } catch {
    return {};
  }
}

export function loadCachedNarrative(
  cacheKey: string
): Record<PhaseKey, PhaseNarrativeText> | null {
  const cache = readClientCache();
  const entry = cache[cacheKey];
  if (!entry || !isValidPhaseNarrativeMap(entry.phases)) return null;
  return entry.phases;
}

export function saveCachedNarrative(
  cacheKey: string,
  phases: Record<PhaseKey, PhaseNarrativeText>
): void {
  if (typeof window === "undefined") return;
  try {
    const cache = readClientCache();
    cache[cacheKey] = { phases, savedAt: Date.now() };
    const entries = Object.entries(cache).sort((a, b) => a[1].savedAt - b[1].savedAt);
    while (entries.length > CLIENT_CACHE_LIMIT) {
      entries.shift();
    }
    const trimmed = Object.fromEntries(entries);
    window.localStorage.setItem(NARRATIVE_CACHE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage quota errors
  }
}
