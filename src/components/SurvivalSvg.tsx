import React from "react";
import { AxisKey, EthicsTrait, PhaseKey, ScenarioKey } from "@/types/diagnosis";

interface SvgProps {
  className?: string;
}

const STICKER_SHADOW = "drop-shadow-[2px_3px_0px_rgba(9,13,22,0.95)]";

export function ZombieMascotSvg({ className = "w-28 h-28" }: SvgProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} ${STICKER_SHADOW}`}
      role="img"
      aria-label="ゾンビマスコット"
    >
      {/* White die-cut sticker halo */}
      <circle cx="60" cy="62" r="46" fill="#f8fafc" stroke="#f8fafc" strokeWidth="10" />
      <rect x="44" y="12" width="32" height="16" rx="8" fill="#f8fafc" stroke="#f8fafc" strokeWidth="10" />
      {/* Biohazard halo */}
      <circle cx="60" cy="62" r="46" fill="#facc15" stroke="#090d16" strokeWidth="5" />
      {/* Zombie head */}
      <rect x="28" y="34" width="64" height="58" rx="22" fill="#84cc16" stroke="#090d16" strokeWidth="5" />
      {/* Stitches & patch */}
      <path d="M36 46 L52 40" stroke="#090d16" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 39 L42 48" stroke="#090d16" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M47 37 L49 46" stroke="#090d16" strokeWidth="3.5" strokeLinecap="round" />
      {/* Bandage on top */}
      <rect x="46" y="18" width="28" height="14" rx="6" fill="#f8fafc" stroke="#090d16" strokeWidth="4.5" />
      <circle cx="56" cy="25" r="2" fill="#ef4444" />
      <circle cx="64" cy="25" r="2" fill="#ef4444" />
      {/* Left X eye */}
      <path d="M39 58 L51 70 M51 58 L39 70" stroke="#090d16" strokeWidth="5" strokeLinecap="round" />
      {/* Right wide comic eye */}
      <circle cx="76" cy="63" r="11" fill="#f8fafc" stroke="#090d16" strokeWidth="4.5" />
      <circle cx="78" cy="64" r="4.5" fill="#090d16" />
      <circle cx="79.5" cy="62" r="1.5" fill="#f8fafc" />
      {/* Mouth */}
      <rect x="41" y="77" width="38" height="12" rx="6" fill="#090d16" />
      <rect x="46" y="78" width="7" height="6" rx="1" fill="#f8fafc" />
      <rect x="61" y="78" width="7" height="6" rx="1" fill="#f8fafc" />
      {/* Green tongue / sweat */}
      <circle cx="96" cy="40" r="6" fill="#38bdf8" stroke="#090d16" strokeWidth="3.5" />
      <circle cx="24" cy="82" r="5" fill="#ef4444" stroke="#090d16" strokeWidth="3" />
    </svg>
  );
}

export function ScenarioStickerSvg({
  scenario,
  className = "w-10 h-10",
}: SvgProps & { scenario: ScenarioKey }) {
  if (scenario === "running") {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="#f8fafc" />
        <circle cx="32" cy="32" r="22" fill="#ef4444" stroke="#090d16" strokeWidth="4" />
        <path
          d="M36 12 L20 34 H32 L26 52 L44 28 H32 L36 12 Z"
          fill="#facc15"
          stroke="#090d16"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="#f8fafc" />
      <circle cx="32" cy="32" r="22" fill="#a3e635" stroke="#090d16" strokeWidth="4" />
      {/* Footprint / shambling zombie marker */}
      <ellipse cx="26" cy="27" rx="7" ry="10" fill="#090d16" />
      <rect x="22" y="38" width="8" height="6" rx="3" fill="#090d16" />
      <ellipse cx="40" cy="34" rx="6" ry="9" fill="#f8fafc" stroke="#090d16" strokeWidth="3.5" />
      <circle cx="40" cy="46" r="3" fill="#f8fafc" stroke="#090d16" strokeWidth="2.5" />
    </svg>
  );
}

export function AxisStickerSvg({
  axis,
  className = "w-9 h-9",
}: SvgProps & { axis: AxisKey }) {
  if (axis === "PHY") {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
        <rect x="6" y="6" width="52" height="52" rx="14" fill="#f8fafc" />
        <rect x="10" y="10" width="44" height="44" rx="11" fill="#fb7185" stroke="#090d16" strokeWidth="4" />
        {/* Heartbeat / sprint pulse */}
        <path
          d="M15 34 H24 L29 20 L35 44 L40 30 L44 34 H49"
          fill="none"
          stroke="#f8fafc"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (axis === "MOB") {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
        <rect x="6" y="6" width="52" height="52" rx="14" fill="#f8fafc" />
        <rect x="10" y="10" width="44" height="44" rx="11" fill="#38bdf8" stroke="#090d16" strokeWidth="4" />
        {/* Steering wheel */}
        <circle cx="32" cy="32" r="14" fill="none" stroke="#090d16" strokeWidth="4.5" />
        <circle cx="32" cy="32" r="4" fill="#facc15" stroke="#090d16" strokeWidth="3" />
        <path d="M18 32 H46 M32 32 V46" stroke="#090d16" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (axis === "SUP") {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
        <rect x="6" y="6" width="52" height="52" rx="14" fill="#f8fafc" />
        <rect x="10" y="10" width="44" height="44" rx="11" fill="#a3e635" stroke="#090d16" strokeWidth="4" />
        {/* Canteen / water drop */}
        <path
          d="M32 16 C32 16 19 30 19 38 C19 45.2 24.8 49 32 49 C39.2 49 45 45.2 45 38 C45 30 32 16 32 16 Z"
          fill="#0ea5e9"
          stroke="#090d16"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="37" r="3" fill="#f8fafc" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#f8fafc" />
      <rect x="10" y="10" width="44" height="44" rx="11" fill="#facc15" stroke="#090d16" strokeWidth="4" />
      {/* Tactical radar / eye */}
      <path
        d="M15 32 Q32 16 49 32 Q32 48 15 32 Z"
        fill="#f8fafc"
        stroke="#090d16"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="6" fill="#090d16" />
      <circle cx="34" cy="30" r="2" fill="#a3e635" />
    </svg>
  );
}

export function PhaseStickerSvg({
  phase,
  className = "w-11 h-11",
}: SvgProps & { phase: PhaseKey }) {
  if (phase === "28h") {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#f8fafc" />
        <circle cx="32" cy="32" r="23" fill="#facc15" stroke="#090d16" strokeWidth="4" />
        <circle cx="32" cy="32" r="14" fill="#f8fafc" stroke="#090d16" strokeWidth="3.5" />
        <path d="M32 23 V32 L39 36" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (phase === "28d") {
    return (
      <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#f8fafc" />
        <circle cx="32" cy="32" r="23" fill="#fb923c" stroke="#090d16" strokeWidth="4" />
        <rect x="20" y="21" width="24" height="24" rx="4" fill="#f8fafc" stroke="#090d16" strokeWidth="3.5" />
        <rect x="20" y="21" width="24" height="8" rx="2" fill="#ef4444" stroke="#090d16" strokeWidth="3" />
        <text x="32" y="40" textAnchor="middle" fontSize="12" fontWeight="900" fill="#090d16">
          28
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#f8fafc" />
      <circle cx="32" cy="32" r="23" fill="#a855f7" stroke="#090d16" strokeWidth="4" />
      <path
        d="M32 15 L45 27 H40 V45 H24 V27 H19 L32 15 Z"
        fill="#f8fafc"
        stroke="#090d16"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <rect x="28" y="34" width="8" height="11" fill="#facc15" stroke="#090d16" strokeWidth="3" />
    </svg>
  );
}

export function WarningBiteStickerSvg({ className = "w-14 h-14" }: SvgProps) {
  return (
    <svg viewBox="0 0 72 72" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
      <path
        d="M36 6 L66 58 H6 Z"
        fill="#f8fafc"
        stroke="#f8fafc"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <path
        d="M36 10 L62 56 H10 Z"
        fill="#ef4444"
        stroke="#090d16"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <rect x="32" y="25" width="8" height="16" rx="4" fill="#facc15" stroke="#090d16" strokeWidth="3" />
      <circle cx="36" cy="48" r="4.5" fill="#facc15" stroke="#090d16" strokeWidth="3" />
    </svg>
  );
}

export function MoralScaleStickerSvg({
  trait,
  className = "w-12 h-12",
}: SvgProps & { trait: EthicsTrait }) {
  const fill = trait === "ruthless" ? "#ef4444" : trait === "altruistic" ? "#38bdf8" : "#facc15";
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#f8fafc" />
      <circle cx="32" cy="32" r="23" fill={fill} stroke="#090d16" strokeWidth="4" />
      <path d="M32 16 V46 M18 24 H46 M22 46 H42" stroke="#090d16" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 24 L13 35 H23 Z" fill="#f8fafc" stroke="#090d16" strokeWidth="3" strokeLinejoin="round" />
      <path d="M46 24 L41 35 H51 Z" fill="#f8fafc" stroke="#090d16" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="32" cy="18" r="4" fill="#f8fafc" stroke="#090d16" strokeWidth="3" />
    </svg>
  );
}

export function GearStickerSvg({ className = "w-12 h-12" }: SvgProps) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#f8fafc" />
      <rect x="10" y="10" width="44" height="44" rx="11" fill="#a3e635" stroke="#090d16" strokeWidth="4" />
      <path
        d="M21 43 L38 26 M35 20 C39 16 46 18 45 24 L41 28 L36 23 L35 20 Z"
        fill="#f8fafc"
        stroke="#090d16"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="16" y="38" width="10" height="10" rx="3" fill="#090d16" transform="rotate(-45 21 43)" />
    </svg>
  );
}

export function MediaStickerSvg({ className = "w-12 h-12" }: SvgProps) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} ${STICKER_SHADOW}`} aria-hidden="true">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#f8fafc" />
      <rect x="10" y="10" width="44" height="44" rx="11" fill="#f472b6" stroke="#090d16" strokeWidth="4" />
      <circle cx="32" cy="32" r="14" fill="#f8fafc" stroke="#090d16" strokeWidth="4" />
      <circle cx="32" cy="32" r="5" fill="#facc15" stroke="#090d16" strokeWidth="3" />
      <path d="M23 23 L27 27" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
