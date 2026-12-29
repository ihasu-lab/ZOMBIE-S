import { ImageResponse } from "next/og";

export const runtime = "edge";

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

const SCENARIO_LABEL: Record<string, { label: string; color: string }> = {
  walking: { label: "WALKING / 歩く", color: "#a3e635" },
  running: { label: "RUNNING / 走る", color: "#ef4444" },
};

const TRAIT_LABEL: Record<string, string> = {
  ruthless: "RUTHLESS",
  balanced: "BALANCED",
  altruistic: "ALTRUISTIC",
};

const VALID_PHASES = ["28h", "28d", "28w"] as const;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const score = clamp(Number(searchParams.get("score") ?? "64"), 0, 100);
  const days = clamp(Number(searchParams.get("days") ?? "88"), 1, 196);
  const p28h = clamp(Number(searchParams.get("p28h") ?? "72"), 1, 99);
  const p28d = clamp(Number(searchParams.get("p28d") ?? "54"), 1, 99);
  const p28w = clamp(Number(searchParams.get("p28w") ?? "38"), 1, 99);
  const scenarioKey = searchParams.get("scenario") ?? "walking";
  const scenario = SCENARIO_LABEL[scenarioKey] ?? SCENARIO_LABEL.walking;
  const traitKey = searchParams.get("trait") ?? "balanced";
  const trait = TRAIT_LABEL[traitKey] ?? "BALANCED";
  const title = (searchParams.get("title") ?? "Zombie Survivor").slice(0, 28);

  const phases = [
    { key: "28h", label: "28H", value: p28h, color: "#facc15" },
    { key: "28d", label: "28D", value: p28d, color: "#fb923c" },
    { key: "28w", label: "28W", value: p28w, color: "#a855f7" },
  ];

  const worstParam = searchParams.get("worst");
  const worstPhase =
    worstParam && VALID_PHASES.includes(worstParam as (typeof VALID_PHASES)[number])
      ? worstParam
      : [...phases].sort((a, b) => a.value - b.value)[0].key;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          padding: "44px",
          fontFamily: "sans-serif",
          color: "#f8fafc",
          border: "12px solid #090d16",
        }}
      >
        {/* Header Row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#a3e635",
                color: "#090d16",
                fontWeight: 900,
                fontSize: "22px",
                padding: "10px 20px",
                borderRadius: "999px",
                border: "4px solid #090d16",
              }}
            >
              ZOMBIE SURVIVAL INDEX
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: scenario.color,
                color: scenarioKey === "running" ? "#ffffff" : "#090d16",
                fontWeight: 900,
                fontSize: "20px",
                padding: "10px 18px",
                borderRadius: "14px",
                border: "4px solid #090d16",
              }}
            >
              {scenario.label}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#ef4444",
                color: "#ffffff",
                fontWeight: 900,
                fontSize: "20px",
                padding: "10px 18px",
                borderRadius: "14px",
                border: "4px solid #090d16",
              }}
            >
              WORST: {worstPhase.toUpperCase()}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              backgroundColor: "#1e293b",
              border: "4px solid #090d16",
              borderRadius: "14px",
              padding: "10px 20px",
              fontSize: "20px",
              fontWeight: 900,
              color: "#facc15",
            }}
          >
            {trait}
          </div>
        </div>

        {/* Main Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "36px",
            alignItems: "stretch",
            flex: 1,
            marginTop: "28px",
            marginBottom: "24px",
          }}
        >
          {/* Left Score Sticker */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              width: "360px",
              backgroundColor: "#090d16",
              border: "6px solid #f8fafc",
              borderRadius: "28px",
              padding: "28px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                fontWeight: 800,
                color: "#94a3b8",
                letterSpacing: "2px",
              }}
            >
              SURVIVAL SCORE
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                marginTop: "8px",
              }}
            >
              <span
                style={{
                  fontSize: "136px",
                  fontWeight: 900,
                  color: "#a3e635",
                  lineHeight: 1,
                }}
              >
                {score}
              </span>
              <span
                style={{
                  fontSize: "34px",
                  fontWeight: 900,
                  color: "#94a3b8",
                  marginLeft: "8px",
                }}
              >
                /100
              </span>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: "16px",
                backgroundColor: "#facc15",
                color: "#090d16",
                fontSize: "24px",
                fontWeight: 900,
                padding: "8px 22px",
                borderRadius: "999px",
              }}
            >
              EST. {days} DAYS
            </div>
          </div>

          {/* Right Panel: Title + 3-Phase Bars */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              flex: 1,
              backgroundColor: "#162033",
              border: "5px solid #090d16",
              borderRadius: "28px",
              padding: "28px 34px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: "20px",
                  fontWeight: 800,
                  color: "#facc15",
                }}
              >
                TITLE BADGE
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: "48px",
                  fontWeight: 900,
                  color: "#f8fafc",
                  lineHeight: 1.15,
                }}
              >
                {title}
              </div>
            </div>

            {/* 28h / 28d / 28w bars */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                marginTop: "18px",
              }}
            >
              {phases.map((p) => {
                const isWorst = p.key === worstPhase;
                const barColor = isWorst ? "#ef4444" : p.color;
                return (
                  <div
                    key={p.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        width: "76px",
                        fontSize: "24px",
                        fontWeight: 900,
                        color: isWorst ? "#fca5a5" : "#f8fafc",
                      }}
                    >
                      {p.label}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flex: 1,
                        height: "34px",
                        backgroundColor: "#090d16",
                        borderRadius: "999px",
                        border: isWorst ? "3px solid #ef4444" : "3px solid #334155",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          width: `${p.value}%`,
                          height: "100%",
                          backgroundColor: barColor,
                          borderRadius: "999px",
                        }}
                      />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        width: "76px",
                        justifyContent: "flex-end",
                        fontSize: "26px",
                        fontWeight: 900,
                        color: barColor,
                      }}
                    >
                      {p.value}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "22px",
              fontWeight: 800,
              color: "#94a3b8",
            }}
          >
            28h → 28d → 28w | ゾンビ生存確率診断
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "20px",
              fontWeight: 800,
              color: "#a3e635",
            }}
          >
            #ゾンビ生存確率診断
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
