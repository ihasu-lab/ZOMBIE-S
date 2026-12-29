"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LITE_QUESTIONS, SCENARIOS } from "@/data/diagnosis-data";
import {
  clearStoredDiagnosis,
  DEFAULT_ANSWERS,
  hasStoredLiteAnswers,
  loadStoredAnswers,
  loadStoredScenario,
  saveStoredAnswers,
  saveStoredScenario,
} from "@/lib/storage";
import { DiagnosisAnswers, ScenarioKey } from "@/types/diagnosis";
import { ScenarioStickerSvg, ZombieMascotSvg } from "@/components/SurvivalSvg";

const SCENARIO_ORDER: ScenarioKey[] = ["walking", "running"];

export default function HomePage() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [answers, setAnswers] = useState<DiagnosisAnswers>(DEFAULT_ANSWERS);
  const [scenario, setScenario] = useState<ScenarioKey>("walking");
  const [step, setStep] = useState(0);
  const [hasPreviousResult, setHasPreviousResult] = useState(false);

  useEffect(() => {
    const storedAnswers = loadStoredAnswers();
    const storedScenario = loadStoredScenario();
    setAnswers(storedAnswers);
    setScenario(storedScenario);
    setHasPreviousResult(hasStoredLiteAnswers(storedAnswers));
    setHydrated(true);
  }, []);

  const currentQ = LITE_QUESTIONS[step];
  const totalSteps = LITE_QUESTIONS.length;
  const progressPct = Math.round(((step + 1) / totalSteps) * 100);

  const bmiValue = useMemo(() => {
    const { heightCm, weightKg } = answers.body;
    if (!heightCm || !weightKg || heightCm <= 0) return null;
    const h = heightCm / 100;
    return Math.round((weightKg / (h * h)) * 10) / 10;
  }, [answers.body]);

  const commitAnswers = (next: DiagnosisAnswers) => {
    setAnswers(next);
    saveStoredAnswers(next);
    setHasPreviousResult(hasStoredLiteAnswers(next));
  };

  const handleScenarioChange = (next: ScenarioKey) => {
    setScenario(next);
    saveStoredScenario(next);
  };

  const handleSingleSelect = (questionId: string, optionId: string) => {
    commitAnswers({
      ...answers,
      liteSingle: { ...answers.liteSingle, [questionId]: optionId },
    });
  };

  const handleMultiToggle = (questionId: string, optionId: string) => {
    const current = answers.liteMulti[questionId] ?? [];
    let nextSelected: string[];
    if (optionId === "none") {
      nextSelected = current.includes("none") ? [] : ["none"];
    } else {
      const withoutNone = current.filter((id) => id !== "none");
      nextSelected = withoutNone.includes(optionId)
        ? withoutNone.filter((id) => id !== optionId)
        : [...withoutNone, optionId];
    }
    commitAnswers({
      ...answers,
      liteMulti: { ...answers.liteMulti, [questionId]: nextSelected },
    });
  };

  const handleBodyChange = (field: "heightCm" | "weightKg", raw: string) => {
    const num = Number(raw);
    const safeVal = Number.isFinite(num) ? Math.max(0, Math.min(300, num)) : 0;
    commitAnswers({
      ...answers,
      body: { ...answers.body, [field]: safeVal },
    });
  };

  const handleResetAll = () => {
    clearStoredDiagnosis();
    setAnswers(DEFAULT_ANSWERS);
    setHasPreviousResult(false);
    setStep(0);
  };

  const isCurrentAnswered = useMemo(() => {
    if (!currentQ) return false;
    if (currentQ.inputType === "body") {
      return answers.body.heightCm >= 100 && answers.body.weightKg >= 20;
    }
    if (currentQ.inputType === "single") {
      return Boolean(answers.liteSingle[currentQ.id]);
    }
    if (currentQ.inputType === "multi") {
      return (answers.liteMulti[currentQ.id] ?? []).length > 0;
    }
    return false;
  }, [answers, currentQ]);

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
      return;
    }
    saveStoredAnswers(answers);
    saveStoredScenario(scenario);
    router.push("/result");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      {/* Hero Header */}
      <header className="sticker-card-light relative mb-6 overflow-hidden rounded-3xl bg-slate-900 p-5 sm:p-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <ZombieMascotSvg className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="sticker-badge rounded-full bg-lime-400 px-3 py-0.5 font-mono-tech text-xs font-black text-slate-950">
                約1分・全8問
              </span>
              <span className="sticker-badge rounded-full bg-amber-300 px-3 py-0.5 font-mono-tech text-xs font-black text-slate-950">
                28h / 28d / 28w
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-4xl">
              ゾンビ生存確率診断
            </h1>
            <p className="text-sm font-medium text-slate-300 sm:text-base">
              舞台は自宅（玄関・窓・門扉・駐車場）と塀の向こうで吠える隣人の犬。3フェーズの生存推移・死因・二つ名を徹底診断します。
            </p>
          </div>
        </div>

        {/* Optional initial scenario picker */}
        <div className="mt-5 border-t-2 border-slate-800 pt-4">
          <p className="mb-2.5 text-center text-xs font-black tracking-wider text-slate-300 sm:text-left">
            発生シナリオを選ぶ（任意・結果画面でも即座に切替可能）
          </p>
          <div className="grid grid-cols-2 gap-3">
            {SCENARIO_ORDER.map((key) => {
              const cfg = SCENARIOS[key];
              const active = scenario === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleScenarioChange(key)}
                  aria-pressed={active}
                  className={`sticker-btn flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left ${
                    active
                      ? key === "running"
                        ? "bg-red-500 text-white"
                        : "bg-lime-400 text-slate-950"
                      : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                  }`}
                >
                  <ScenarioStickerSvg scenario={key} className="h-9 w-9 shrink-0" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-black sm:text-sm">
                      {cfg.label}
                    </div>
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
        </div>

        {hydrated && hasPreviousResult && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-slate-950 bg-slate-800/90 px-3.5 py-2 text-xs">
            <span className="font-bold text-slate-200">
              前回の診断データがブラウザに残っています
            </span>
            <Link
              href="/result"
              className="sticker-badge rounded-full bg-amber-300 px-3 py-1 font-black text-slate-950 hover:bg-amber-200"
            >
              前回の結果を見る →
            </Link>
          </div>
        )}
      </header>

      {/* Wizard Card */}
      <section className="sticker-card rounded-3xl bg-slate-900 p-5 sm:p-8">
        {/* Progress header */}
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-black sm:text-sm">
            <div className="flex items-center gap-2">
              <span className="sticker-badge rounded-md bg-lime-400 px-2.5 py-0.5 text-slate-950">
                {currentQ.category}
              </span>
              <span className="font-mono-tech text-slate-300">
                STEP {step + 1} / {totalSteps}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="text-xs font-bold text-slate-400 underline underline-offset-4 hover:text-red-300"
            >
              最初からリセット
            </button>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full border-2 border-slate-950 bg-slate-800">
            <div
              className="h-full rounded-full bg-lime-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Step dots */}
        <div className="mb-5 flex flex-wrap gap-1.5">
          {LITE_QUESTIONS.map((q, idx) => {
            const isActive = idx === step;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setStep(idx)}
                className={`h-7 min-w-7 rounded-lg border-2 border-slate-950 px-2 font-mono-tech text-xs font-black transition-colors ${
                  isActive
                    ? "bg-amber-300 text-slate-950"
                    : idx < step
                      ? "bg-lime-400/80 text-slate-950"
                      : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
                aria-label={`Q${idx + 1}へ移動`}
              >
                Q{idx + 1}
              </button>
            );
          })}
        </div>

        {/* Question Prompt */}
        <h2 className="mb-5 text-xl font-black leading-snug text-white sm:text-2xl">
          {currentQ.prompt}
        </h2>

        {/* Input Types */}
        {currentQ.inputType === "body" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block rounded-2xl border-2 border-slate-950 bg-slate-800 p-4">
                <span className="mb-1.5 block text-xs font-black text-lime-300">
                  身長 (cm)
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={100}
                    max={250}
                    value={answers.body.heightCm || ""}
                    onChange={(e) => handleBodyChange("heightCm", e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-950 bg-slate-950 px-3 py-2.5 font-mono-tech text-xl font-black text-white focus:border-lime-400 focus:outline-none"
                    placeholder="170"
                  />
                  <span className="text-sm font-black text-slate-300">cm</span>
                </div>
              </label>
              <label className="block rounded-2xl border-2 border-slate-950 bg-slate-800 p-4">
                <span className="mb-1.5 block text-xs font-black text-lime-300">
                  体重 (kg)
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={20}
                    max={200}
                    value={answers.body.weightKg || ""}
                    onChange={(e) => handleBodyChange("weightKg", e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-950 bg-slate-950 px-3 py-2.5 font-mono-tech text-xl font-black text-white focus:border-lime-400 focus:outline-none"
                    placeholder="65"
                  />
                  <span className="text-sm font-black text-slate-300">kg</span>
                </div>
              </label>
            </div>
            <div className="rounded-xl border-2 border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs font-bold text-slate-300 sm:text-sm">
              目安 BMI:{" "}
              <span className="font-mono-tech text-base font-black text-amber-300">
                {bmiValue !== null ? bmiValue.toFixed(1) : "--"}
              </span>
              <span className="ml-2 text-xs text-slate-400">
                ※ 19.5〜24.5 付近がダッシュ・持久力の基準レンジ
              </span>
            </div>
          </div>
        )}

        {currentQ.inputType === "single" && currentQ.options && (
          <div className="grid grid-cols-1 gap-3">
            {currentQ.options.map((opt) => {
              const active = answers.liteSingle[currentQ.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSingleSelect(currentQ.id, opt.id)}
                  aria-pressed={active}
                  className={`sticker-btn flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-black sm:text-base ${
                    active
                      ? "bg-lime-400 text-slate-950"
                      : "bg-slate-800 text-slate-100 hover:bg-slate-700"
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-slate-950 text-xs ${
                      active ? "bg-slate-950 text-lime-400" : "bg-slate-900"
                    }`}
                  >
                    {active ? "✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {currentQ.inputType === "multi" && currentQ.options && (
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-400">
              ※当てはまるものをすべて選択（「なし／特になし」を選ぶと他が解除されます）
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQ.options.map((opt) => {
                const selected = answers.liteMulti[currentQ.id] ?? [];
                const active = selected.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleMultiToggle(currentQ.id, opt.id)}
                    aria-pressed={active}
                    className={`sticker-btn flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-left text-sm font-black ${
                      active
                        ? "bg-sky-400 text-slate-950"
                        : "bg-slate-800 text-slate-100 hover:bg-slate-700"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-slate-950 text-xs ${
                        active ? "bg-slate-950 text-sky-400" : "bg-slate-900"
                      }`}
                    >
                      {active ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t-2 border-slate-800 pt-5">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="sticker-btn rounded-xl bg-slate-800 px-5 py-3 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← 戻る
          </button>

          <button
            type="button"
            onClick={handleNext}
            className={`sticker-btn rounded-xl px-6 py-3 text-sm font-black sm:text-base ${
              step === totalSteps - 1
                ? "bg-amber-300 text-slate-950 hover:bg-amber-200"
                : isCurrentAnswered
                  ? "bg-lime-400 text-slate-950 hover:bg-lime-300"
                  : "bg-slate-700 text-slate-200 hover:bg-slate-600"
            }`}
          >
            {step === totalSteps - 1 ? "診断結果を見る →" : "次へ →"}
          </button>
        </div>
        {!isCurrentAnswered && step < totalSteps - 1 && (
          <p className="mt-2 text-right text-xs font-bold text-slate-400">
            未選択のままでもスキップして進めます
          </p>
        )}
      </section>
    </div>
  );
}
