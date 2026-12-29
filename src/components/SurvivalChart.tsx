import React from "react";
import { PhaseKey, PhaseResult, ScenarioKey } from "@/types/diagnosis";
import { SCENARIOS } from "@/data/diagnosis-data";

interface SurvivalChartProps {
  phases: PhaseResult[];
  scenario: ScenarioKey;
  worstPhase: PhaseKey;
}

const LINE_COLOR: Record<ScenarioKey, string> = {
  walking: "#a3e635",
  running: "#ef4444",
};

const AREA_COLOR: Record<ScenarioKey, string> = {
  walking: "rgba(163, 230, 53, 0.22)",
  running: "rgba(239, 68, 68, 0.22)",
};

export function SurvivalChart({ phases, scenario, worstPhase }: SurvivalChartProps) {
  const width = 640;
  const height = 260;
  const padLeft = 56;
  const padRight = 56;
  const padTop = 44;
  const padBottom = 52;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = phases.map((p, idx) => {
    const x =
      phases.length > 1
        ? padLeft + (plotW * idx) / (phases.length - 1)
        : padLeft + plotW / 2;
    const y = padTop + plotH - (p.survivalRate / 100) * plotH;
    return { ...p, x, y };
  });

  const linePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints =
    points.length > 0
      ? `${points[0].x},${padTop + plotH} ${linePoints} ${points[points.length - 1].x},${padTop + plotH}`
      : "";

  const yTicks = [0, 25, 50, 75, 100];
  const strokeColor = LINE_COLOR[scenario];
  const areaColor = AREA_COLOR[scenario];

  return (
    <div className="sticker-card rounded-2xl bg-slate-900 p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-lime-400">
            SURVIVAL CURVE (28h → 28d → 28w)
          </p>
          <h2 className="text-lg font-black text-white sm:text-xl">
            生存率推移グラフ
          </h2>
        </div>
        <span className="sticker-badge inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-xs font-black text-white">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full border border-slate-950"
            style={{ backgroundColor: strokeColor }}
          />
          {SCENARIOS[scenario].label}
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[320px]"
          role="img"
          aria-label="28時間後、28日後、28週後の生存率推移グラフ"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => {
            const y = padTop + plotH - (tick / 100) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={tick === 50 ? "rgba(250,204,21,0.35)" : "rgba(148,163,184,0.22)"}
                  strokeWidth={tick === 0 ? 2.5 : 1.5}
                  strokeDasharray={tick === 0 ? undefined : "6 6"}
                />
                <text
                  x={padLeft - 12}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fontWeight="700"
                  fill="#94a3b8"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Shaded area */}
          {areaPoints && <polygon points={areaPoints} fill={areaColor} />}

          {/* Bold comic outline behind line */}
          {linePoints && (
            <polyline
              points={linePoints}
              fill="none"
              stroke="#090d16"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {/* Main survival curve */}
          {linePoints && (
            <polyline
              points={linePoints}
              fill="none"
              stroke={strokeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Nodes & labels */}
          {points.map((pt) => {
            const isWorst = pt.phase === worstPhase;
            const nodeColor = isWorst ? "#ef4444" : strokeColor;
            return (
              <g key={pt.phase}>
                {/* Vertical guide */}
                <line
                  x1={pt.x}
                  y1={pt.y}
                  x2={pt.x}
                  y2={padTop + plotH}
                  stroke="rgba(248,250,252,0.18)"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
                {/* Sticker halo circle */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="13"
                  fill="#f8fafc"
                  stroke="#090d16"
                  strokeWidth="3.5"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="7.5"
                  fill={nodeColor}
                  stroke="#090d16"
                  strokeWidth="2.5"
                />

                {/* Percentage pill above node */}
                <g transform={`translate(${pt.x}, ${Math.max(22, pt.y - 26)})`}>
                  <rect
                    x="-34"
                    y="-14"
                    width="68"
                    height="24"
                    rx="12"
                    fill={isWorst ? "#ef4444" : "#f8fafc"}
                    stroke="#090d16"
                    strokeWidth="2.5"
                  />
                  <text
                    x="0"
                    y="2.5"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="900"
                    fill={isWorst ? "#ffffff" : "#090d16"}
                  >
                    {pt.survivalRate}%
                  </text>
                </g>

                {/* X-axis label */}
                <text
                  x={pt.x}
                  y={padTop + plotH + 24}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="900"
                  fill="#f8fafc"
                >
                  {pt.phase}
                </text>
                <text
                  x={pt.x}
                  y={padTop + plotH + 41}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={isWorst ? "#fca5a5" : "#94a3b8"}
                >
                  {pt.label}
                  {isWorst ? "（最危険）" : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Step-to-step delta badges */}
      {phases.length === 3 && (
        <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:text-sm">
          {[
            { from: phases[0], to: phases[1] },
            { from: phases[1], to: phases[2] },
          ].map(({ from, to }) => {
            const diff = to.survivalRate - from.survivalRate;
            return (
              <div
                key={`${from.phase}-${to.phase}`}
                className="flex items-center justify-between rounded-xl border-2 border-slate-950 bg-slate-800 px-3 py-2 font-bold"
              >
                <span className="text-slate-300">
                  {from.phase} → {to.phase}
                </span>
                <span
                  className={
                    diff < -20
                      ? "text-red-400 font-black"
                      : diff < 0
                        ? "text-amber-300 font-black"
                        : "text-lime-400 font-black"
                  }
                >
                  {diff > 0 ? `+${diff}` : diff}pt
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
