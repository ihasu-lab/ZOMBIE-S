import { NextResponse } from "next/server";
import {
  buildFallbackNarrative,
  buildNarrativeCacheKey,
  isValidPhaseNarrativeMap,
} from "@/lib/narrative";
import {
  AxisKey,
  EthicsTrait,
  NarrativeRequestPayload,
  NarrativeResponsePayload,
  PhaseKey,
  PhaseNarrativeText,
  ScenarioKey,
} from "@/types/diagnosis";

const MAX_SERVER_CACHE_SIZE = 500;
const GEMINI_TIMEOUT_MS = 5000;

const serverCache = new Map<string, Record<PhaseKey, PhaseNarrativeText>>();

const VALID_AXES: AxisKey[] = ["PHY", "MOB", "SUP", "TAC"];
const VALID_PHASES: PhaseKey[] = ["28h", "28d", "28w"];
const VALID_SCENARIOS: ScenarioKey[] = ["walking", "running"];
const VALID_TRAITS: EthicsTrait[] = ["ruthless", "balanced", "altruistic"];

function setServerCache(
  key: string,
  phases: Record<PhaseKey, PhaseNarrativeText>
): void {
  if (serverCache.has(key)) {
    serverCache.delete(key);
  }
  while (serverCache.size >= MAX_SERVER_CACHE_SIZE) {
    const oldestKey = serverCache.keys().next().value;
    if (oldestKey === undefined) break;
    serverCache.delete(oldestKey);
  }
  serverCache.set(key, phases);
}

function clampNum(value: unknown, fallback = 0): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function normalizePayload(raw: unknown): NarrativeRequestPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  const scenario: ScenarioKey = VALID_SCENARIOS.includes(obj.scenario as ScenarioKey)
    ? (obj.scenario as ScenarioKey)
    : "walking";
  const ethicsTrait: EthicsTrait = VALID_TRAITS.includes(obj.ethicsTrait as EthicsTrait)
    ? (obj.ethicsTrait as EthicsTrait)
    : "balanced";
  const worstPhase: PhaseKey = VALID_PHASES.includes(obj.worstPhase as PhaseKey)
    ? (obj.worstPhase as PhaseKey)
    : "28w";

  const rawAxes = (obj.axisScores ?? {}) as Record<string, unknown>;
  const axisScores: Record<AxisKey, number> = {
    PHY: clampNum(rawAxes.PHY),
    MOB: clampNum(rawAxes.MOB),
    SUP: clampNum(rawAxes.SUP),
    TAC: clampNum(rawAxes.TAC),
  };

  const rawWeak = Array.isArray(obj.weakestAxes) ? obj.weakestAxes : [];
  const weakestAxes: AxisKey[] = rawWeak.filter((ax): ax is AxisKey =>
    VALID_AXES.includes(ax as AxisKey)
  );
  if (weakestAxes.length === 0) {
    weakestAxes.push("TAC");
  }

  const rawRates = (obj.phaseRates ?? {}) as Record<string, unknown>;
  const phaseRates: Record<PhaseKey, number> = {
    "28h": clampNum(rawRates["28h"], 50),
    "28d": clampNum(rawRates["28d"], 35),
    "28w": clampNum(rawRates["28w"], 25),
  };

  const rawMoralSummary = Array.isArray(obj.moralSummary) ? obj.moralSummary : [];
  const moralSummary = rawMoralSummary
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .slice(0, 8)
    .map((item) => item.trim().slice(0, 80));

  return {
    scenario,
    finalScore: clampNum(obj.finalScore, 50),
    axisScores,
    weakestAxes,
    worstPhase,
    ethicsTrait,
    answeredExtendedCount: Math.max(
      0,
      Math.min(11, Math.round(Number(obj.answeredExtendedCount) || 0))
    ),
    answeredMoralCount: Math.max(
      0,
      Math.min(8, Math.round(Number(obj.answeredMoralCount) || 0))
    ),
    phaseRates,
    moralSummary,
  };
}

function buildGeminiPrompt(payload: NarrativeRequestPayload): string {
  const hasD3 = (payload.moralSummary ?? []).some((line) => line.startsWith("D3:"));

  return [
    "あなたはゾンビパンデミック生存診断アプリのライターです。",
    "以下の条件から、28h（28時間後）・28d（28日後）・28w（28週後）の各フェーズについて、eventSummary（自宅周辺の状況1文・35〜60文字目安）とcauseOfDeath（具体的な死因・致命傷1文・45〜75文字目安）を日本語で作成してください。",
    "",
    "【causeOfDeath（死因の着地）の厳守ルール】",
    "- 「身動きが取れなくなる」「脱落」「詰み」「退場」「限界を迎える」などの曖昧な状態描写で終わらせないこと。",
    "- 各フェーズで「何が決定打になって命を落としたか（具体的な死因・致命傷）」まで必ず1文（45〜75文字目安）でドライに着地させること。",
    "- 過度なゴア・残虐描写、説教調、私物ネタ・自由入力ネタはすべて禁止。",
    "- 数値スコアや生存率は変えず、上位弱点軸（weakestAxes）と各フェーズのテーマが自然に噛み合う決定打を書くこと。",
    "",
    "【舞台・テーマ分散（厳守）】",
    "- 舞台は「自宅（玄関・窓・門扉・駐車場）」を中心に統一する。自宅外の商業施設や高速道路など別の舞台は出さない。",
    "- 3フェーズすべてで「犬」「吠える」「走る」「ダッシュ」「脚力」「息切れ」を反復しないこと。",
    hasD3
      ? "- 28h: 玄関・門扉・初動の判断ミスによる死因にする（moralSummaryにD3:があるため、28hで1回だけ隣家の犬をスパイスとして使ってよい）。"
      : "- 28h: 玄関・門扉・初動の判断ミスによる死因にする（D3未回答のため、3フェーズすべてで犬・吠えるの話題は禁止）。",
    payload.scenario === "running"
      ? "  ※ running（走るゾンビ）のため、28hは初動の速度差で門扉・玄関・車への退避が間に合わない決定打にする。"
      : "  ※ walking（歩くゾンビ）のため、28hは戸締まり・視界確認・包囲読み違いの初動ミスを決定打にする。",
    "- 28d: 水・電源・防寒・衛生・移動手段の破綻による致命傷（例：低体温、脱水、誤飲による急性症状、整備不良での包囲・咬傷など）にする。犬・吠える・脚力・走る・ダッシュ・息切れは禁止。",
    "- 28w: 家の傷み・部品欠品・隣人や同行者との関係悪化や孤立による敗北（例：破損した建具からの夜間侵入・咬傷、孤立下での傷口感染、関係破綻による締め出し等）にする。犬・吠える・脚力・走る・ダッシュ・息切れは禁止。",
    "",
    "【入力データ】",
    JSON.stringify(payload),
    "",
    "【出力JSON形式（このキー構造のJSONのみ出力）】",
    '{"28h":{"eventSummary":"...","causeOfDeath":"..."},"28d":{"eventSummary":"...","causeOfDeath":"..."},"28w":{"eventSummary":"...","causeOfDeath":"..."}}',
  ].join("\n");
}

function extractJsonObject(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = normalizePayload(rawBody);
  if (!payload) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const cacheKey = buildNarrativeCacheKey(payload);
  const cached = serverCache.get(cacheKey);
  if (cached) {
    const body: NarrativeResponsePayload = {
      source: "cache",
      cacheKey,
      phases: cached,
    };
    return NextResponse.json(body);
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.6-flash";

  if (!apiKey) {
    const body: NarrativeResponsePayload = {
      source: "fallback",
      cacheKey,
      phases: buildFallbackNarrative(payload),
    };
    return NextResponse.json(body);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildGeminiPrompt(payload) }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Empty Gemini response");
    }

    const parsed = extractJsonObject(text);
    if (!isValidPhaseNarrativeMap(parsed)) {
      throw new Error("Malformed narrative JSON");
    }

    setServerCache(cacheKey, parsed);
    const body: NarrativeResponsePayload = {
      source: "ai",
      cacheKey,
      model,
      phases: parsed,
    };
    return NextResponse.json(body);
  } catch {
    const body: NarrativeResponsePayload = {
      source: "fallback",
      cacheKey,
      phases: buildFallbackNarrative(payload),
    };
    return NextResponse.json(body);
  } finally {
    clearTimeout(timeoutId);
  }
}
