"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { buildAmazonUrl, MORAL_EXTREME_QUESTIONS, SCENARIOS } from "@/data/diagnosis-data";
import { calculateDiagnosis } from "@/lib/scoring";
import {
  buildNarrativeCacheKey,
  loadCachedNarrative,
  saveCachedNarrative,
} from "@/lib/narrative";
import {
  DEFAULT_ANSWERS,
  hasStoredLiteAnswers,
  loadStoredAnswers,
  loadStoredScenario,
  saveStoredScenario,
} from "@/lib/storage";
import {
  AxisKey,
  DiagnosisAnswers,
  NarrativeRequestPayload,
  NarrativeResponsePayload,
  NarrativeSource,
  PhaseKey,
  PhaseNarrativeText,
  ScenarioKey,
} from "@/types/diagnosis";
import { SurvivalChart } from "@/components/SurvivalChart";
import { ExtendedAndMoralPanel } from "@/components/ExtendedAndMoralPanel";
import {
  AxisStickerSvg,
  GearStickerSvg,
  MediaStickerSvg,
  MoralScaleStickerSvg,
  PhaseStickerSvg,
  ScenarioStickerSvg,
  ZombieMascotSvg,
} from "@/components/SurvivalSvg";

const SCENARIO_ORDER: ScenarioKey[] = ["walking", "running"];

const AXIS_META: Record<AxisKey, { label: string; color: string }> = {
  PHY: { label: "体力 / ダッシュ", color: "#fb7185" },
  MOB: { label: "機動力 / 脱出", color: "#38bdf8" },
  SUP: { label: "備蓄 / 生活力", color: "#a3e635" },
  TAC: { label: "判断 / スキル", color: "#facc15" },
};

const TRAIT_LABEL = {
  ruthless: "冷徹寄り",
  balanced: "バランス型",
  altruistic: "人情派",
} as const;

export default function ResultPage() {
  const [hydrated, setHydrated] = useState(false);
  const [answers, setAnswers] = useState<DiagnosisAnswers>(DEFAULT_ANSWERS);
  const [scenario, setScenario] = useState<ScenarioKey>("walking");
  const [copied, setCopied] = useState(false);
  const [narrativeOverride, setNarrativeOverride] = useState<{
    key: string;
    source: NarrativeSource;
    phases: Record<PhaseKey, PhaseNarrativeText>;
  } | null>(null);
  const [narrativeLoading, setNarrativeLoading] = useState(false);

  useEffect(() => {
    setAnswers(loadStoredAnswers());
    setScenario(loadStoredScenario());
    setHydrated(true);
  }, []);

  const output = useMemo(
    () => calculateDiagnosis(answers, scenario),
    [answers, scenario]
  );

  const hasLite = useMemo(() => hasStoredLiteAnswers(answers), [answers]);

  const moralSummary = useMemo(() => {
    const lines: string[] = [];
    for (const q of MORAL_EXTREME_QUESTIONS) {
      const picked = q.options.find((o) => o.id === answers.moralChoices[q.id]);
      if (!picked) continue;
      const code = q.id.split("_")[0].toUpperCase();
      lines.push(`${code}: ${picked.label}`);
    }
    return lines;
  }, [answers.moralChoices]);

  const narrativePayload = useMemo<NarrativeRequestPayload>(() => {
    const p28h = output.phases.find((p) => p.phase === "28h")?.survivalRate ?? 0;
    const p28d = output.phases.find((p) => p.phase === "28d")?.survivalRate ?? 0;
    const p28w = output.phases.find((p) => p.phase === "28w")?.survivalRate ?? 0;
    return {
      scenario: output.scenario,
      finalScore: output.finalScore,
      axisScores: output.axisScores,
      weakestAxes: output.weakestAxes,
      worstPhase: output.worstPhase,
      ethicsTrait: output.ethicsTrait,
      answeredExtendedCount: output.answeredExtendedCount,
      answeredMoralCount: output.answeredMoralCount,
      phaseRates: { "28h": p28h, "28d": p28d, "28w": p28w },
      moralSummary,
    };
  }, [moralSummary, output]);

  const narrativeKey = useMemo(
    () => buildNarrativeCacheKey(narrativePayload),
    [narrativePayload]
  );

  useEffect(() => {
    if (!hydrated) return;

    const clientCached = loadCachedNarrative(narrativeKey);
    if (clientCached) {
      setNarrativeOverride({
        key: narrativeKey,
        source: "cache",
        phases: clientCached,
      });
      setNarrativeLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    const timer = setTimeout(async () => {
      if (!active) return;
      setNarrativeLoading(true);
      try {
        const res = await fetch("/api/narrative", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(narrativePayload),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as NarrativeResponsePayload;
        if (!active) return;
        if (data.source === "ai" || data.source === "cache") {
          saveCachedNarrative(narrativeKey, data.phases);
          setNarrativeOverride({
            key: narrativeKey,
            source: data.source,
            phases: data.phases,
          });
        } else {
          setNarrativeOverride({
            key: narrativeKey,
            source: "fallback",
            phases: data.phases,
          });
        }
      } catch {
        // Silently keep deterministic PHASE_TEMPLATES_HOME text
      } finally {
        if (active) setNarrativeLoading(false);
      }
    }, 450);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [hydrated, narrativeKey, narrativePayload]);

  const displayPhases = useMemo(() => {
    if (narrativeOverride && narrativeOverride.key === narrativeKey) {
      return output.phases.map((phase) => ({
        ...phase,
        eventSummary:
          narrativeOverride.phases[phase.phase]?.eventSummary ?? phase.eventSummary,
        causeOfDeath:
          narrativeOverride.phases[phase.phase]?.causeOfDeath ?? phase.causeOfDeath,
      }));
    }
    return output.phases;
  }, [narrativeKey, narrativeOverride, output.phases]);

  const narrativeSource: NarrativeSource =
    narrativeOverride && narrativeOverride.key === narrativeKey
      ? narrativeOverride.source
      : "fallback";

  const handleScenarioSwitch = (next: ScenarioKey) => {
    setScenario(next);
    saveStoredScenario(next);
  };

  const ogQuery = useMemo(() => {
    const p28h = output.phases.find((p) => p.phase === "28h")?.survivalRate ?? 0;
    const p28d = output.phases.find((p) => p.phase === "28d")?.survivalRate ?? 0;
    const p28w = output.phases.find((p) => p.phase === "28w")?.survivalRate ?? 0;
    const params = new URLSearchParams({
      score: String(output.finalScore),
      title: output.titleBadge,
      days: String(output.estimatedDays),
      scenario: output.scenario,
      worst: output.worstPhase,
      p28h: String(p28h),
      p28d: String(p28d),
      p28w: String(p28w),
      trait: output.ethicsTrait,
    });
    return `/api/og?${params.toString()}`;
  }, [output]);

  const shareText = useMemo(() => {
    const p28h = output.phases.find((p) => p.phase === "28h")?.survivalRate ?? 0;
    const p28d = output.phases.find((p) => p.phase === "28d")?.survivalRate ?? 0;
    const p28w = output.phases.find((p) => p.phase === "28w")?.survivalRate ?? 0;
    return [
      `【ゾンビ生存確率診断】${SCENARIOS[scenario].label}モード`,
      `総合スコア: ${output.finalScore}/100（生存目安: 約${output.estimatedDays}日）`,
      `二つ名:「${output.titleBadge}」`,
      `推移: 28h ${p28h}% → 28d ${p28d}% → 28w ${p28w}%（最危険: ${output.worstPhase}）`,
      "#ゾンビ生存確率診断",
    ].join("\n");
  }, [output, scenario]);

  const xShareUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const sharePageUrl = `${origin}/result`;
    const params = new URLSearchParams({
      text: shareText,
      url: sharePageUrl,
    });
    return `https://twitter.com/intent/tweet?${params.toString()}`;
  }, [shareText]);

  const threadsShareUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const params = new URLSearchParams({
      text: `${shareText}\n${origin}/result`,
    });
    return `https://www.threads.net/intent/post?${params.toString()}`;
  }, [shareText]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors in restricted environments
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="sticker-card rounded-3xl bg-slate-900 p-8 text-center">
          <p className="font-mono-tech text-sm font-black text-lime-400">
            CALCULATING SURVIVAL INDEX...
          </p>
        </div>
      </div>
    );
  }

  const currentScenarioCfg = SCENARIOS[scenario];
  const narrativeBadge = narrativeLoading
    ? { label: "AI文章を生成中…", className: "bg-sky-400 text-slate-950" }
    : narrativeSource === "ai"
      ? { label: "AI肉付け済", className: "bg-lime-400 text-slate-950" }
      : narrativeSource === "cache"
        ? { label: "キャッシュ", className: "bg-amber-300 text-slate-950" }
        : { label: "固定テンプレ", className: "bg-slate-700 text-slate-200" };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:py-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="sticker-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-black text-white sm:text-sm"
        >
          ← ライト8問をやり直す
        </Link>
        <div className="flex items-center gap-2">
          <a
            href="#deep-dive"
            className="sticker-badge rounded-full bg-amber-300 px-3 py-1 text-xs font-black text-slate-950 hover:bg-amber-200"
          >
            拡張11問＆モラル8問へ ↓
          </a>
        </div>
      </div>

      {/* Unanswered lite quiz hint */}
      {!hasLite && (
        <div className="sticker-card flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sky-400 p-4 text-slate-950">
          <p className="text-sm font-black">
            ライト8問の回答がまだ保存されていません。現在は初期プレビュー表示中です。
          </p>
          <Link
            href="/"
            className="sticker-badge rounded-full bg-slate-950 px-4 py-1.5 text-xs font-black text-lime-300"
          >
            ライト8問を受ける →
          </Link>
        </div>
      )}

      {/* Instant Scenario Toggle Bar */}
      <section className="sticker-card rounded-2xl bg-slate-900 p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-lime-400">
            SCENARIO SWITCH (即時再計算)
          </span>
          <span className="text-xs font-bold text-slate-300">
            {currentScenarioCfg.description}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {SCENARIO_ORDER.map((key) => {
            const cfg = SCENARIOS[key];
            const active = scenario === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleScenarioSwitch(key)}
                aria-pressed={active}
                className={`sticker-btn flex items-center justify-center gap-2.5 rounded-xl px-4 py-2.5 ${
                  active
                    ? key === "running"
                      ? "bg-red-500 text-white"
                      : "bg-lime-400 text-slate-950"
                    : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                }`}
              >
                <ScenarioStickerSvg scenario={key} className="h-8 w-8 shrink-0" />
                <div className="text-left">
                  <div className="text-xs font-black sm:text-sm">{cfg.label}</div>
                  <div
                    className={`font-mono-tech text-[10px] font-bold ${
                      active
                        ? key === "running"
                          ? "text-red-100"
                          : "text-slate-900"
                        : "text-slate-400"
                    }`}
                  >
                    {cfg.badge}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hero Result Card */}
      <section className="sticker-card-light rounded-3xl bg-slate-900 p-5 sm:p-8">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
          {/* Mascot + Score Block */}
          <div className="flex flex-col items-center gap-3 md:w-56 md:shrink-0">
            <ZombieMascotSvg className="h-28 w-28" />
            <div className="sticker-card w-full rounded-2xl bg-slate-950 px-4 py-3 text-center">
              <p className="font-mono-tech text-[11px] font-bold tracking-widest text-slate-400">
                SURVIVAL INDEX
              </p>
              <div className="flex items-baseline justify-center gap-1">
                <span className="font-mono-tech text-5xl font-black text-lime-400">
                  {output.finalScore}
                </span>
                <span className="font-mono-tech text-lg font-bold text-slate-400">
                  /100
                </span>
              </div>
              <p className="mt-1 text-xs font-black text-amber-300">
                生存日数目安：約 {output.estimatedDays} 日
              </p>
            </div>
          </div>

          {/* Title, Ethics, 4 Axes */}
          <div className="w-full flex-1 space-y-5">
            <div className="flex flex-col items-center gap-3 text-center md:flex-row md:items-center md:justify-between md:text-left">
              <div>
                <p className="font-mono-tech text-xs font-bold tracking-widest text-amber-300">
                  YOUR TITLE BADGE（二つ名）
                </p>
                <h1 className="mt-1 text-2xl font-black text-white sm:text-3xl">
                  「{output.titleBadge}」
                </h1>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-slate-950 bg-slate-800 px-3 py-2">
                <MoralScaleStickerSvg
                  trait={output.ethicsTrait}
                  className="h-10 w-10"
                />
                <div className="text-left">
                  <div className="text-[10px] font-bold text-slate-400">
                    倫理タイプ
                  </div>
                  <div className="text-xs font-black text-white">
                    {TRAIT_LABEL[output.ethicsTrait]}（
                    {output.ruthlessScore >= 0 ? "+" : ""}
                    {output.ruthlessScore}）
                  </div>
                </div>
              </div>
            </div>

            {/* Status chips */}
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              <span className="sticker-badge rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-lime-300">
                拡張補正: {output.extendedDeltaClamped >= 0 ? "+" : ""}
                {output.extendedDeltaClamped}pt（{output.answeredExtendedCount}/11）
              </span>
              <span className="sticker-badge rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-amber-300">
                モラル回答: {output.answeredMoralCount}/8
              </span>
              <span className="sticker-badge rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-slate-200">
                舞台: 自宅・隣犬 / {currentScenarioCfg.label}
              </span>
            </div>

            {/* 4-Axis Score Bars */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(["PHY", "MOB", "SUP", "TAC"] as AxisKey[]).map((ax) => {
                const score = output.axisScores[ax];
                const isWeak = output.weakestAxes.includes(ax);
                const meta = AXIS_META[ax];
                return (
                  <div
                    key={ax}
                    className={`rounded-xl border-2 border-slate-950 p-3 ${
                      isWeak ? "bg-red-950/40" : "bg-slate-800/80"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <AxisStickerSvg axis={ax} className="h-8 w-8 shrink-0" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono-tech text-xs font-black text-white">
                              {ax}
                            </span>
                            {isWeak && (
                              <span className="rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                                弱点
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-bold text-slate-300">
                            {meta.label}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono-tech text-lg font-black text-white">
                        {score}
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full border-2 border-slate-950 bg-slate-950">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${score}%`,
                          backgroundColor: isWeak ? "#ef4444" : meta.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Survival Chart */}
      <SurvivalChart
        phases={displayPhases}
        scenario={scenario}
        worstPhase={output.worstPhase}
      />

      {/* 3-Phase Breakdown Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 px-1">
          <div>
            <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-amber-300">
              HOME TIMELINE BREAKDOWN
            </p>
            <h2 className="text-xl font-black text-white">
              3フェーズの生存率・死因シミュレーション
            </h2>
          </div>
          <span
            className={`sticker-badge rounded-full px-3 py-1 text-[11px] font-black ${narrativeBadge.className}`}
          >
            {narrativeBadge.label}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {displayPhases.map((phase) => {
            const isWorst = phase.phase === output.worstPhase;
            return (
              <article
                key={phase.phase}
                className={`sticker-card flex flex-col justify-between rounded-2xl p-4 ${
                  isWorst ? "bg-red-950/60" : "bg-slate-900"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <PhaseStickerSvg phase={phase.phase} className="h-11 w-11" />
                      <div>
                        <div className="font-mono-tech text-xs font-black text-slate-400">
                          {phase.phase}
                        </div>
                        <div className="text-base font-black text-white">
                          {phase.label}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`font-mono-tech text-2xl font-black ${
                          isWorst ? "text-red-400" : "text-lime-400"
                        }`}
                      >
                        {phase.survivalRate}%
                      </div>
                      {isWorst && (
                        <span className="rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                          最危険
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="rounded-xl border-2 border-slate-950 bg-slate-800/90 p-2.5 text-xs font-bold leading-relaxed text-slate-200">
                    {phase.eventSummary}
                  </p>

                  <div>
                    <p className="mb-1 text-[11px] font-black text-red-300">
                      想定される死因
                    </p>
                    <p className="text-xs font-bold leading-relaxed text-slate-100">
                      {phase.causeOfDeath}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Extended 11 & Moral 8 Panel */}
      <ExtendedAndMoralPanel
        answers={answers}
        onAnswersChange={setAnswers}
        extendedDeltaClamped={output.extendedDeltaClamped}
        answeredExtendedCount={output.answeredExtendedCount}
        answeredMoralCount={output.answeredMoralCount}
        ruthlessScore={output.ruthlessScore}
        ethicsTrait={output.ethicsTrait}
      />

      {/* Amazon Affiliate 2 Slots */}
      <section className="sticker-card rounded-2xl bg-slate-900 p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-lime-400">
              WEAKNESS RECOVERY — AMAZON
            </p>
            <h2 className="text-xl font-black text-white">
              弱点連動おすすめ（実用ギア1＋DVD/書籍1）
            </h2>
          </div>
          <span className="sticker-badge rounded-full bg-amber-300 px-3 py-1 text-[11px] font-black text-slate-950">
            改善日数はすべて「ネタ補正目安」
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {output.recommendations.slice(0, 2).map((item) => {
            const isGear = item.kind === "gear";
            const url = buildAmazonUrl(item.searchQuery);
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border-2 border-slate-950 bg-slate-800 p-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    {isGear ? (
                      <GearStickerSvg className="h-12 w-12 shrink-0" />
                    ) : (
                      <MediaStickerSvg className="h-12 w-12 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`sticker-badge rounded px-2 py-0.5 text-[10px] font-black ${
                            isGear
                              ? "bg-lime-400 text-slate-950"
                              : "bg-pink-400 text-slate-950"
                          }`}
                        >
                          {isGear ? "実用ギア枠" : "DVD / 書籍枠"}
                        </span>
                        <span className="font-mono-tech text-[10px] font-bold text-slate-300">
                          {item.axis} / {item.phase}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-white">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs font-bold leading-relaxed text-slate-300 sm:text-sm">
                    {item.pitch}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-700/70 pt-3">
                  <span className="sticker-badge rounded-full bg-slate-950 px-3 py-1 text-xs font-black text-lime-300">
                    +{item.jokeBonusDays}日（ネタ補正目安）
                  </span>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`sticker-btn rounded-xl px-4 py-2 text-xs font-black ${
                      isGear
                        ? "bg-lime-400 text-slate-950"
                        : "bg-pink-400 text-slate-950"
                    }`}
                  >
                    Amazonで見る ↗
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-3 text-[11px] font-bold text-slate-400">
          ※表示される改善日数（+◯日）は診断演出上の「ネタ補正目安」です。実効的な生存保証ではありません。アソシエイトタグ未設定時はAmazon検索ページへリンクします。
        </p>
      </section>

      {/* Share & Actions */}
      <section className="sticker-card rounded-2xl bg-slate-900 p-4 sm:p-6">
        <div className="mb-4">
          <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-sky-400">
            SHARE YOUR RESULT
          </p>
          <h2 className="text-xl font-black text-white">
            診断結果をシェアする
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={xShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sticker-btn flex items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white hover:bg-slate-800"
          >
            X でシェア ↗
          </a>
          <a
            href={threadsShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sticker-btn flex items-center justify-center rounded-xl bg-indigo-500 px-4 py-3 text-sm font-black text-white hover:bg-indigo-400"
          >
            Threads でシェア ↗
          </a>
          <a
            href={ogQuery}
            target="_blank"
            rel="noopener noreferrer"
            className="sticker-btn flex items-center justify-center rounded-xl bg-lime-400 px-4 py-3 text-sm font-black text-slate-950 hover:bg-lime-300"
          >
            シェア画像 (OGP) ↗
          </a>
          <button
            type="button"
            onClick={handleCopyShare}
            className="sticker-btn flex items-center justify-center rounded-xl bg-amber-300 px-4 py-3 text-sm font-black text-slate-950 hover:bg-amber-200"
          >
            {copied ? "コピー完了！" : "結果テキストをコピー"}
          </button>
        </div>

        <pre className="mt-4 overflow-x-auto rounded-xl border-2 border-slate-950 bg-slate-950 p-3 font-sans text-xs font-bold leading-relaxed text-slate-300">
          {shareText}
        </pre>
      </section>
    </div>
  );
}
