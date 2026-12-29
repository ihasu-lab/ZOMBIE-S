"use client";

import React, { useState } from "react";
import {
  EXTENDED_QUESTIONS,
  MORAL_EXTREME_QUESTIONS,
} from "@/data/diagnosis-data";
import { saveStoredAnswers } from "@/lib/storage";
import { DiagnosisAnswers, EthicsTrait } from "@/types/diagnosis";

interface ExtendedAndMoralPanelProps {
  answers: DiagnosisAnswers;
  onAnswersChange: (next: DiagnosisAnswers) => void;
  extendedDeltaClamped: number;
  answeredExtendedCount: number;
  answeredMoralCount: number;
  ruthlessScore: number;
  ethicsTrait: EthicsTrait;
}

const TRAIT_LABEL: Record<EthicsTrait, { text: string; className: string }> = {
  ruthless: {
    text: "冷徹寄り",
    className: "bg-red-500 text-white",
  },
  balanced: {
    text: "バランス型",
    className: "bg-amber-300 text-slate-950",
  },
  altruistic: {
    text: "人情派",
    className: "bg-sky-400 text-slate-950",
  },
};

export function ExtendedAndMoralPanel({
  answers,
  onAnswersChange,
  extendedDeltaClamped,
  answeredExtendedCount,
  answeredMoralCount,
  ruthlessScore,
  ethicsTrait,
}: ExtendedAndMoralPanelProps) {
  const [activeTab, setActiveTab] = useState<"extended" | "moral">("extended");

  const commitAnswers = (next: DiagnosisAnswers) => {
    saveStoredAnswers(next);
    onAnswersChange(next);
  };

  const handleExtendedSelect = (questionId: string, optionId: string) => {
    const current = answers.extendedSingle[questionId];
    const nextExtended = { ...answers.extendedSingle };
    if (current === optionId) {
      delete nextExtended[questionId];
    } else {
      nextExtended[questionId] = optionId;
    }
    commitAnswers({
      ...answers,
      extendedSingle: nextExtended,
    });
  };

  const handleMoralSelect = (questionId: string, optionId: string) => {
    const current = answers.moralChoices[questionId];
    const nextMoral = { ...answers.moralChoices };
    if (current === optionId) {
      delete nextMoral[questionId];
    } else {
      nextMoral[questionId] = optionId;
    }
    commitAnswers({
      ...answers,
      moralChoices: nextMoral,
    });
  };

  const handleClearExtended = () => {
    commitAnswers({
      ...answers,
      extendedSingle: {},
      extendedMulti: {},
    });
  };

  const handleClearMoral = () => {
    commitAnswers({
      ...answers,
      moralChoices: {},
    });
  };

  const traitMeta = TRAIT_LABEL[ethicsTrait];

  return (
    <section
      id="deep-dive"
      className="sticker-card rounded-2xl bg-slate-900 p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-amber-300">
            DEEP DIVE — REALTIME RECALC
          </p>
          <h2 className="text-xl font-black text-white sm:text-2xl">
            追加診断パネル（任意・即時再計算）
          </h2>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            回答すると即座にブラウザへ自動保存され、上のスコア・推移グラフ・二つ名が更新されます。未回答は 0 補正扱いです。
          </p>
        </div>
      </div>

      {/* Tab selector */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setActiveTab("extended")}
          className={`sticker-btn flex items-center justify-between rounded-xl px-4 py-3 text-left ${
            activeTab === "extended"
              ? "bg-lime-400 text-slate-950"
              : "bg-slate-800 text-slate-100 hover:bg-slate-700"
          }`}
        >
          <div>
            <div className="text-sm font-black sm:text-base">
              拡張版（11問）
            </div>
            <div
              className={`text-xs font-bold ${
                activeTab === "extended" ? "text-slate-900" : "text-slate-400"
              }`}
            >
              車種・バイク・自転車・装備
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              className={`sticker-badge rounded-full px-2.5 py-0.5 text-xs font-black ${
                activeTab === "extended"
                  ? "bg-slate-950 text-lime-300"
                  : "bg-slate-900 text-lime-300"
              }`}
            >
              回答済 {answeredExtendedCount}/11
            </span>
            <span className="font-mono-tech text-[11px] font-black">
              補正 {extendedDeltaClamped >= 0 ? "+" : ""}
              {extendedDeltaClamped}pt
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("moral")}
          className={`sticker-btn flex items-center justify-between rounded-xl px-4 py-3 text-left ${
            activeTab === "moral"
              ? "bg-amber-300 text-slate-950"
              : "bg-slate-800 text-slate-100 hover:bg-slate-700"
          }`}
        >
          <div>
            <div className="text-sm font-black sm:text-base">
              モラル＆極限モード（D1〜D8）
            </div>
            <div
              className={`text-xs font-bold ${
                activeTab === "moral" ? "text-slate-900" : "text-slate-400"
              }`}
            >
              二つ名・28w補正に反映
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              className={`sticker-badge rounded-full px-2.5 py-0.5 text-xs font-black ${
                activeTab === "moral"
                  ? "bg-slate-950 text-amber-300"
                  : "bg-slate-900 text-amber-300"
              }`}
            >
              回答済 {answeredMoralCount}/8
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-black ${traitMeta.className}`}
            >
              {traitMeta.text}
            </span>
          </div>
        </button>
      </div>

      {/* Extended Tab */}
      {activeTab === "extended" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-slate-950 bg-slate-800 px-3.5 py-2.5 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-2 font-bold text-slate-200">
              <span>総合補正（±25上限）:</span>
              <span
                className={`sticker-badge rounded-full px-2.5 py-0.5 font-mono-tech text-xs font-black ${
                  extendedDeltaClamped > 0
                    ? "bg-lime-400 text-slate-950"
                    : extendedDeltaClamped < 0
                      ? "bg-red-500 text-white"
                      : "bg-slate-700 text-slate-200"
                }`}
              >
                {extendedDeltaClamped >= 0 ? "+" : ""}
                {extendedDeltaClamped}pt
              </span>
              <span className="text-slate-400">
                ※同じ選択肢を再クリックすると未回答（0補正）に戻ります
              </span>
            </div>
            {answeredExtendedCount > 0 && (
              <button
                type="button"
                onClick={handleClearExtended}
                className="rounded-lg border-2 border-slate-700 px-2.5 py-1 text-xs font-bold text-slate-300 hover:border-red-400 hover:text-red-300"
              >
                このタブをリセット
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {EXTENDED_QUESTIONS.map((q) => {
              const selectedId = answers.extendedSingle[q.id];
              const isAnswered = Boolean(selectedId);
              return (
                <article
                  key={q.id}
                  className={`rounded-xl border-2 border-slate-950 p-3.5 transition-colors ${
                    isAnswered ? "bg-slate-800/95" : "bg-slate-950/60"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="sticker-badge rounded-md bg-slate-700 px-2 py-0.5 text-[11px] font-black text-lime-300">
                      {q.category}
                    </span>
                    {isAnswered ? (
                      <span className="sticker-badge rounded-full bg-lime-400 px-2 py-0.5 text-[11px] font-black text-slate-950">
                        回答済
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-500">
                        未回答（0補正）
                      </span>
                    )}
                  </div>
                  <h3 className="mb-2.5 text-sm font-black text-white">
                    {q.prompt}
                  </h3>
                  <div className="space-y-1.5">
                    {q.options?.map((opt) => {
                      const active = selectedId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleExtendedSelect(q.id, opt.id)}
                          aria-pressed={active}
                          className={`w-full rounded-lg border-2 px-3 py-2 text-left text-xs font-bold transition-colors sm:text-sm ${
                            active
                              ? "border-slate-950 bg-lime-400 text-slate-950 shadow-[2px_2px_0_#090d16]"
                              : "border-slate-700/80 bg-slate-900 text-slate-200 hover:border-lime-400/70"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Moral Tab */}
      {activeTab === "moral" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-slate-950 bg-slate-800 px-3.5 py-2.5 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-2 font-bold text-slate-200">
              <span>倫理傾向:</span>
              <span
                className={`sticker-badge rounded-full px-2.5 py-0.5 text-xs font-black ${traitMeta.className}`}
              >
                {traitMeta.text}（冷徹指数 {ruthlessScore >= 0 ? "+" : ""}
                {ruthlessScore}）
              </span>
            </div>
            {answeredMoralCount > 0 && (
              <button
                type="button"
                onClick={handleClearMoral}
                className="rounded-lg border-2 border-slate-700 px-2.5 py-1 text-xs font-bold text-slate-300 hover:border-red-400 hover:text-red-300"
              >
                このタブをリセット
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {MORAL_EXTREME_QUESTIONS.map((q) => {
              const selectedId = answers.moralChoices[q.id];
              const isAnswered = Boolean(selectedId);
              return (
                <article
                  key={q.id}
                  className={`rounded-xl border-2 border-slate-950 p-3.5 transition-colors ${
                    isAnswered ? "bg-slate-800/95" : "bg-slate-950/60"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="sticker-badge rounded-md bg-slate-700 px-2 py-0.5 text-[11px] font-black text-amber-300">
                      {q.category}
                    </span>
                    {isAnswered ? (
                      <span className="sticker-badge rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-black text-slate-950">
                        回答済
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-slate-500">
                        未回答（0補正）
                      </span>
                    )}
                  </div>
                  <h3 className="mb-2.5 text-sm font-black text-white">
                    {q.prompt}
                  </h3>
                  <div className="space-y-1.5">
                    {q.options.map((opt) => {
                      const active = selectedId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleMoralSelect(q.id, opt.id)}
                          aria-pressed={active}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg border-2 px-3 py-2 text-left text-xs font-bold transition-colors sm:text-sm ${
                            active
                              ? "border-slate-950 bg-amber-300 text-slate-950 shadow-[2px_2px_0_#090d16]"
                              : "border-slate-700/80 bg-slate-900 text-slate-200 hover:border-amber-300/70"
                          }`}
                        >
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
