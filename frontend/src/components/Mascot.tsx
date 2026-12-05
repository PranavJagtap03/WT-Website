import { useEffect, useState, useId } from "react";

interface MascotProps {
  mode?: "hero" | "card" | "static";
  isCoveringEyes?: boolean;
  isWrongPassword?: boolean;
  isSuccess?: boolean;
  isPeeking?: boolean;
  isWaving?: boolean;
  className?: string;
}

export function Mascot({
  mode = "static",
  isCoveringEyes = false,
  isWrongPassword = false,
  isSuccess = false,
  isPeeking = false,
  isWaving = false,
  className = "",
}: MascotProps) {
  const [internalShake, setInternalShake] = useState(false);
  const reactId = useId().replace(/:/g, "");
  const leftEyeClipId = `mascot-left-eye-${reactId}`;
  const rightEyeClipId = `mascot-right-eye-${reactId}`;

  useEffect(() => {
    if (isWrongPassword) {
      setInternalShake(true);
      const timer = setTimeout(() => setInternalShake(false), 700);
      return () => clearTimeout(timer);
    }
  }, [isWrongPassword]);

  // Static Mascot (Zero animations, clean crisp vector art)
  if (mode === "static") {
    return (
      <div className={`mascot-static ${className}`} aria-hidden="true">
        <svg
          className="mascot-static-svg"
          viewBox="0 0 130 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Feet */}
          <ellipse cx="50" cy="128" rx="8" ry="4.5" fill="#FFB703" />
          <ellipse cx="80" cy="128" rx="8" ry="4.5" fill="#FFB703" />

          {/* Main Coral Body */}
          <ellipse
            cx="65"
            cy="70"
            rx="48"
            ry="55"
            fill="#FF7A59"
            stroke="#FFFFFF"
            strokeWidth="6"
          />

          {/* Left Wing (Resting) */}
          <path
            d="M20 65 C12 75 14 92 24 98 C30 96 32 86 30 75 Z"
            fill="#FF5E36"
            stroke="#FFFFFF"
            strokeWidth="3"
          />

          {/* Right Wing (Resting) */}
          <path
            d="M110 65 C118 75 116 92 106 98 C100 96 98 86 100 75 Z"
            fill="#FF5E36"
            stroke="#FFFFFF"
            strokeWidth="3"
          />

          {/* Eyes (Open & Crisp) */}
          <circle cx="48" cy="46" r="16" fill="#FFFFFF" />
          <circle cx="82" cy="46" r="16" fill="#FFFFFF" />
          <circle cx="49" cy="46" r="8" fill="#1F2A44" />
          <circle cx="81" cy="46" r="8" fill="#1F2A44" />
          <circle cx="52" cy="43" r="2.8" fill="#FFFFFF" />
          <circle cx="84" cy="43" r="2.8" fill="#FFFFFF" />

          {/* Yellow Beak */}
          <polygon points="65,65 57,52 73,52" fill="#FFD166" />

          {/* Cream Oval Belly with bold GC */}
          <ellipse cx="65" cy="88" rx="27" ry="24" fill="#FFF8E7" />
          <text
            x="65"
            y="94"
            textAnchor="middle"
            fill="#1F2A44"
            fontSize="18"
            fontWeight="900"
            fontFamily="inherit"
          >
            GC
          </text>
        </svg>
      </div>
    );
  }

  // When used on Home Hero directly
  if (mode === "hero") {
    return (
      <div className={`mascot mascot--hero ${className}`} aria-hidden="true">
        <svg
          className="mascot-svg"
          viewBox="0 0 130 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <clipPath id={leftEyeClipId}>
              <circle cx="48" cy="46" r="16" />
            </clipPath>
            <clipPath id={rightEyeClipId}>
              <circle cx="82" cy="46" r="16" />
            </clipPath>
          </defs>

          {/* Feet */}
          <ellipse cx="50" cy="128" rx="8" ry="4.5" fill="#FFB703" />
          <ellipse cx="80" cy="128" rx="8" ry="4.5" fill="#FFB703" />

          {/* Main Coral Body */}
          <ellipse
            cx="65"
            cy="70"
            rx="48"
            ry="55"
            fill="#FF7A59"
            stroke="#FFFFFF"
            strokeWidth="6"
          />

          {/* Left Wing (Curled) */}
          <path
            d="M20 65 C12 75 14 92 24 98 C30 96 32 86 30 75 Z"
            fill="#FF5E36"
            stroke="#FFFFFF"
            strokeWidth="3"
          />

          {/* Right Waving Wing */}
          <g className="mascot-hero-wing" style={{ transformOrigin: "98px 65px" }}>
            <path
              d="M98 62 C115 50 128 62 120 78 C112 84 104 80 98 72 Z"
              fill="#FF5E36"
              stroke="#FFFFFF"
              strokeWidth="3"
            />
          </g>

          {/* Left Eye & Smooth Eyelid */}
          <g className="mascot-eye-left">
            <circle cx="48" cy="46" r="16" fill="#FFFFFF" />
            <circle cx="49" cy="46" r="8" fill="#1F2A44" />
            <circle cx="52" cy="43" r="2.8" fill="#FFFFFF" />
            <g clipPath={`url(#${leftEyeClipId})`}>
              <g className="mascot-eyelid-slice">
                <rect x="30" y="8" width="36" height="42" fill="#FF7A59" />
                <path
                  d="M34 49 Q48 54 62 49"
                  stroke="#1F2A44"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </g>
          </g>

          {/* Right Eye & Smooth Eyelid */}
          <g className="mascot-eye-right">
            <circle cx="82" cy="46" r="16" fill="#FFFFFF" />
            <circle cx="81" cy="46" r="8" fill="#1F2A44" />
            <circle cx="84" cy="43" r="2.8" fill="#FFFFFF" />
            <g clipPath={`url(#${rightEyeClipId})`}>
              <g className="mascot-eyelid-slice">
                <rect x="64" y="8" width="36" height="42" fill="#FF7A59" />
                <path
                  d="M68 49 Q82 54 96 49"
                  stroke="#1F2A44"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </g>
          </g>

          {/* Yellow Beak */}
          <polygon points="65,65 57,52 73,52" fill="#FFD166" />

          {/* Cream Oval Belly with bold GC */}
          <ellipse cx="65" cy="88" rx="27" ry="24" fill="#FFF8E7" />
          <text
            x="65"
            y="94"
            textAnchor="middle"
            fill="#1F2A44"
            fontSize="18"
            fontWeight="900"
            fontFamily="inherit"
          >
            GC
          </text>
        </svg>
      </div>
    );
  }

  // When used on Login / Signup Cards
  return (
    <div
      className={`mascot-card-wrapper ${isPeeking ? "mascot--peeking" : ""} ${
        isSuccess ? "mascot--success" : ""
      } ${internalShake ? "mascot--shake" : ""} ${className}`}
      aria-hidden="true"
    >
      {/* Success Star Burst with Vector SVG Stars */}
      {isSuccess && (
        <div className="mascot-star-burst">
          <svg className="burst-star star-1" viewBox="0 0 24 24" width="20" height="20">
            <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" fill="#FFD166" />
          </svg>
          <svg className="burst-star star-2" viewBox="0 0 24 24" width="16" height="16">
            <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" fill="#FF7A59" />
          </svg>
          <svg className="burst-star star-3" viewBox="0 0 24 24" width="24" height="24">
            <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" fill="#FFD166" />
          </svg>
          <svg className="burst-star star-4" viewBox="0 0 24 24" width="18" height="18">
            <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" fill="#38BDF8" />
          </svg>
          <svg className="burst-star star-5" viewBox="0 0 24 24" width="20" height="20">
            <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" fill="#FFD166" />
          </svg>
        </div>
      )}

      <svg
        className="mascot-svg"
        viewBox="0 0 130 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={leftEyeClipId}>
            <circle cx="48" cy="46" r="16" />
          </clipPath>
          <clipPath id={rightEyeClipId}>
            <circle cx="82" cy="46" r="16" />
          </clipPath>
        </defs>

        {/* Feet perched on card */}
        <ellipse cx="50" cy="126" rx="8" ry="4.5" fill="#FFB703" />
        <ellipse cx="80" cy="126" rx="8" ry="4.5" fill="#FFB703" />

        {/* Main Flat Coral Body */}
        <ellipse
          cx="65"
          cy="68"
          rx="48"
          ry="54"
          fill="#FF7A59"
          stroke="#FFFFFF"
          strokeWidth="6"
        />

        {/* Eyes Container */}
        <g className="mascot-eyes">
          {/* Left Eye & Smooth Eyelid */}
          <g className="mascot-eye-left">
            <circle cx="48" cy="46" r="16" fill="#FFFFFF" />
            <circle cx="49" cy="46" r="8" fill="#1F2A44" />
            <circle cx="52" cy="43" r="2.8" fill="#FFFFFF" />
            <g clipPath={`url(#${leftEyeClipId})`}>
              <g className="mascot-eyelid-slice">
                <rect x="30" y="8" width="36" height="42" fill="#FF7A59" />
                <path
                  d="M34 49 Q48 54 62 49"
                  stroke="#1F2A44"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </g>
          </g>

          {/* Right Eye & Smooth Eyelid */}
          <g className="mascot-eye-right">
            <circle cx="82" cy="46" r="16" fill="#FFFFFF" />
            <circle cx="81" cy="46" r="8" fill="#1F2A44" />
            <circle cx="84" cy="43" r="2.8" fill="#FFFFFF" />
            <g clipPath={`url(#${rightEyeClipId})`}>
              <g className="mascot-eyelid-slice">
                <rect x="64" y="8" width="36" height="42" fill="#FF7A59" />
                <path
                  d="M68 49 Q82 54 96 49"
                  stroke="#1F2A44"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </g>
          </g>
        </g>

        {/* Yellow Beak */}
        <polygon points="65,65 57,52 73,52" fill="#FFD166" />

        {/* Cream Oval Belly with bold GC */}
        <ellipse cx="65" cy="88" rx="27" ry="24" fill="#FFF8E7" />
        <text
          x="65"
          y="94"
          textAnchor="middle"
          fill="#1F2A44"
          fontSize="18"
          fontWeight="900"
          fontFamily="inherit"
        >
          GC
        </text>

        {/* Left Wing (curled or covering left eye) */}
        <g
          className={`mascot-wing mascot-wing-left ${isCoveringEyes ? "mascot-wing--covering" : ""}`}
          style={{ transformOrigin: "24px 68px" }}
        >
          <path
            d="M24 62 C14 72 16 92 28 98 C36 96 36 84 32 72 Z"
            fill="#FF5E36"
            stroke="#FFFFFF"
            strokeWidth="3.5"
          />
        </g>

        {/* Right Wing (curled, waving, or covering right eye) */}
        <g
          className={`mascot-wing mascot-wing-right ${isCoveringEyes ? "mascot-wing--covering" : ""} ${
            isWaving ? "mascot-wing--waving" : ""
          }`}
          style={{ transformOrigin: "106px 68px" }}
        >
          <path
            d="M106 62 C116 72 114 92 102 98 C94 96 94 84 98 72 Z"
            fill="#FF5E36"
            stroke="#FFFFFF"
            strokeWidth="3.5"
          />
        </g>
      </svg>
    </div>
  );
}
