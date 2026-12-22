import type { ReactNode } from "react";
import type { ProvinceId } from "../data/provinceTypes";

const RED = "#DC2626";
const BLUE = "#0B5ED7";
const GREEN = "#15803D";
const YELLOW = "#FACC15";
const ORANGE = "#F97316";
const SCHOOL_YG = "#C7EA1F";
const INK = "#0F172A";

function SquarePlate({ children }: { children: ReactNode }) {
  return (
    <>
      <rect x="4" y="4" width="56" height="56" rx="6" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
      <rect x="7" y="7" width="50" height="50" rx="4" fill="none" stroke="#E2E8F0" strokeWidth="1" />
      {children}
    </>
  );
}

function ProhibitionOverlay() {
  return (
    <>
      <circle cx="32" cy="32" r="21" fill="none" stroke={RED} strokeWidth="4.6" />
      <line x1="17.5" y1="17.5" x2="46.5" y2="46.5" stroke={RED} strokeWidth="4.6" strokeLinecap="round" />
    </>
  );
}

function GreenCirclePlate({ children }: { children: ReactNode }) {
  return (
    <SquarePlate>
      {children}
      <circle cx="32" cy="32" r="21" fill="none" stroke={GREEN} strokeWidth="4.8" />
    </SquarePlate>
  );
}

function DiamondPlate({ fill = YELLOW, children }: { fill?: string; children: ReactNode }) {
  return (
    <>
      <rect
        x="11"
        y="11"
        width="42"
        height="42"
        rx="4"
        transform="rotate(45 32 32)"
        fill={fill}
        stroke={INK}
        strokeWidth="2.4"
      />
      <rect
        x="14.2"
        y="14.2"
        width="35.6"
        height="35.6"
        rx="2.6"
        transform="rotate(45 32 32)"
        fill="none"
        stroke={INK}
        strokeWidth="1.2"
      />
      {children}
    </>
  );
}

function SpeedPlate({ value, bg = "#FFFFFF", fg = INK }: { value: string; bg?: string; fg?: string }) {
  return (
    <>
      <rect x="11" y="4" width="42" height="56" rx="5" fill={bg} stroke={INK} strokeWidth="2.4" />
      <rect x="14.2" y="7.2" width="35.6" height="49.6" rx="3" fill="none" stroke={fg} strokeWidth="1.2" opacity="0.85" />
      <text
        x="32"
        y="18.5"
        textAnchor="middle"
        fill={fg}
        fontSize="6.7"
        fontWeight="700"
        fontFamily="Space Grotesk, Inter, sans-serif"
        letterSpacing="0.4"
      >
        MAXIMUM
      </text>
      <text
        x="32"
        y={value.length >= 3 ? "44.5" : "46.5"}
        textAnchor="middle"
        fill={fg}
        fontSize={value.length >= 3 ? "18.5" : "24"}
        fontWeight="700"
        fontFamily="Space Grotesk, Inter, sans-serif"
      >
        {value}
      </text>
    </>
  );
}

function PedestrianSilhouette({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={INK}>
      <circle cx="0" cy="-12" r="3.1" />
      <path d="M-1.8 -8.2 L2.2 -8.2 L3.4 -1.5 L7 2.2 L5.3 4 L1.5 0.5 L0.8 4.2 L5 11.5 L2.5 12.6 L-1 6.2 L-3.5 12.6 L-6 11.7 L-2.4 2.5 L-2.6 -3.5 L-6 0.2 L-7.6 -1.4 L-3.2 -7 Z" />
    </g>
  );
}

export function SignFace({ id, province = "ns" }: { id: string; province?: ProvinceId }) {
  switch (id) {
    // ==================== REGULATORY ORDERS ====================
    case "stop":
      return (
        <>
          <polygon points="21,4 43,4 60,21 60,43 43,60 21,60 4,43 4,21" fill={RED} stroke="#FFFFFF" strokeWidth="1.5" />
          <polygon points="22.4,7.5 41.6,7.5 56.5,22.4 56.5,41.6 41.6,56.5 22.4,56.5 7.5,41.6 7.5,22.4" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
          <text x="32" y="37.5" textAnchor="middle" fill="#FFFFFF" fontSize="15.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.5">
            STOP
          </text>
        </>
      );

    case "allway":
      return (
        <>
          <polygon points="23,3 41,3 53,15 53,31 41,43 23,43 11,31 11,15" fill={RED} />
          <polygon points="24,5.6 40,5.6 50.4,16 50.4,30 40,40.4 24,40.4 13.6,30 13.6,16" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
          <text x="32" y="27" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            STOP
          </text>
          <rect x="9" y="46.5" width="46" height="14.5" rx="3" fill={RED} />
          <rect x="11" y="48.5" width="42" height="10.5" rx="1.8" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
          <text x="32" y="56.4" textAnchor="middle" fill="#FFFFFF" fontSize="8.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.5">
            ALL WAY
          </text>
        </>
      );

    case "yield":
      return (
        <>
          <polygon
            points="6,10 58,10 32,58"
            fill="#FFFFFF"
            stroke={RED}
            strokeWidth="6.8"
            strokeLinejoin="round"
          />
          <text
            x="32"
            y="25.5"
            textAnchor="middle"
            fill={RED}
            fontSize="9.6"
            fontWeight="700"
            fontFamily="Space Grotesk, sans-serif"
            letterSpacing="0.4"
          >
            YIELD
          </text>
        </>
      );

    case "school":
      return (
        <>
          <polygon
            points="32,5 57,22 52,58 12,58 7,22"
            fill={SCHOOL_YG}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="32,8.8 53.5,23.6 49.2,54.8 14.8,54.8 10.5,23.6"
            fill="none"
            stroke={INK}
            strokeWidth="1.1"
          />
          {/* Larger child left */}
          <g fill={INK} transform="translate(24, 37) scale(0.88)">
            <circle cx="0" cy="-12" r="3.1" />
            <path d="M-2 -8.2 L2.5 -8.2 L4.2 -1 L7.8 2.5 L6.2 4.2 L2.4 0.8 L1.8 5.2 L5.5 13 L2.8 13.8 L-0.5 7 L-3.4 13.8 L-6 12.8 L-2.4 3.5 L-2.8 -3 L-6.2 0.8 L-7.8 -1 L-3.4 -6.8 Z" />
          </g>
          {/* Smaller child right */}
          <g fill={INK} transform="translate(40, 40) scale(0.72)">
            <circle cx="0" cy="-12" r="3.2" />
            <path d="M-2 -8.2 L2.5 -8.2 L4.2 -1 L7.8 2.5 L6.2 4.2 L2.4 0.8 L1.8 5.2 L5.5 13 L2.8 13.8 L-0.5 7 L-3.4 13.8 L-6 12.8 L-2.4 3.5 L-2.8 -3 L-6.2 0.8 L-7.8 -1 L-3.4 -6.8 Z" />
          </g>
        </>
      );

    case "speed30":
      return <SpeedPlate value="30" />;

    case "speed40":
      return <SpeedPlate value="40" />;

    case "speed":
      return <SpeedPlate value="50" />;

    case "speed100":
      return <SpeedPlate value="100" />;

    case "workspeed":
      return <SpeedPlate value="60" bg={ORANGE} fg={INK} />;

    case "donotenter":
      return (
        <SquarePlate>
          <circle cx="32" cy="32" r="21" fill={RED} />
          <rect x="17" y="27.5" width="30" height="9" rx="2" fill="#FFFFFF" />
        </SquarePlate>
      );

    case "wrongway":
      return (
        <>
          <rect x="4" y="13" width="56" height="38" rx="5" fill={RED} stroke="#FFFFFF" strokeWidth="1.2" />
          <rect x="7" y="16" width="50" height="32" rx="3" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          <text x="32" y="30.5" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.4">
            WRONG
          </text>
          <text x="32" y="42.5" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.8">
            WAY
          </text>
        </>
      );

    case "oneway":
      return (
        <>
          <rect x="3" y="16" width="58" height="32" rx="4" fill={INK} />
          <rect x="5.5" y="18.5" width="53" height="27" rx="2.5" fill="none" stroke="#FFFFFF" strokeWidth="1.2" />
          <path d="M11 26.5 H39 V21.5 L53 32 L39 42.5 V37.5 H11 Z" fill="#FFFFFF" />
          <text x="27" y="34.4" textAnchor="middle" fill={INK} fontSize="6.7" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            ONE WAY
          </text>
        </>
      );

    case "noleft":
      return (
        <SquarePlate>
          {/* 90-degree vertical stem turning left */}
          <path d="M38 46 V29 Q38 25 34 25 H24" fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="16.5,25 26.5,19 26.5,31" fill={INK} />
          <ProhibitionOverlay />
        </SquarePlate>
      );

    case "noright":
      return (
        <SquarePlate>
          {/* 90-degree vertical stem turning right */}
          <path d="M26 46 V29 Q26 25 30 25 H40" fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="47.5,25 37.5,19 37.5,31" fill={INK} />
          <ProhibitionOverlay />
        </SquarePlate>
      );

    case "norightred":
      return (
        <>
          <rect x="6" y="3" width="52" height="58" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.2" />
          {/* Top prohibition circle with right-turn arrow (pure SVG transform for Safari/cross-browser parity) */}
          <g transform="translate(32 25) scale(0.76) translate(-32 -32)">
            <path d="M25 47 V29 Q25 25 29 25 H40" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
            <polygon points="48,25 37.5,18.5 37.5,31.5" fill={INK} />
            <circle cx="32" cy="32" r="22" fill="none" stroke={RED} strokeWidth="5.2" />
            <line x1="16.5" y1="16.5" x2="47.5" y2="47.5" stroke={RED} strokeWidth="5.2" strokeLinecap="round" />
          </g>
          {/* Red dot + ON RED plaque */}
          <circle cx="15.5" cy="51.5" r="4" fill={RED} />
          <text x="37" y="54.2" textAnchor="middle" fill={INK} fontSize="7.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            ON RED
          </text>
        </>
      );

    case "nouturn":
      return (
        <SquarePlate>
          <path
            d="M40 46 V26.5 A8 8 0 0 0 24 26.5 V35"
            fill="none"
            stroke={INK}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <polygon points="24,43 18,33 30,33" fill={INK} />
          <ProhibitionOverlay />
        </SquarePlate>
      );

    case "nopass":
      return (
        <SquarePlate>
          {/* Two side-by-side car silhouettes */}
          <g fill={INK}>
            {/* Left passing car */}
            <rect x="17" y="28" width="12" height="10" rx="2" />
            <path d="M18.8 28 L20.5 23.2 H25.5 L27.2 28 Z" />
            <rect x="18.4" y="37.5" width="2.8" height="3.2" rx="0.8" />
            <rect x="24.8" y="37.5" width="2.8" height="3.2" rx="0.8" />
            {/* Right overtaken car */}
            <rect x="35" y="28" width="12" height="10" rx="2" />
            <path d="M36.8 28 L38.5 23.2 H43.5 L45.2 28 Z" />
            <rect x="36.4" y="37.5" width="2.8" height="3.2" rx="0.8" />
            <rect x="42.8" y="37.5" width="2.8" height="3.2" rx="0.8" />
          </g>
          <ProhibitionOverlay />
        </SquarePlate>
      );

    case "keepright":
      return (
        <SquarePlate>
          {/* Black median island nose at bottom-left */}
          <path d="M15 51 V39 Q15 32 22 32 Q29 32 29 39 V51 Z" fill={INK} />
          {/* Arrow curving UP and around to the right */}
          <path d="M23 50 C23 41 42 40 42 29 V23" fill="none" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
          <polygon points="42,14 34.5,24.5 49.5,24.5" fill={INK} />
        </SquarePlate>
      );

    case "crossbuck":
      return (
        <>
          {/* Authentic Canadian Railway Crossbuck: blank white X with bold red border, NO text */}
          <g transform="rotate(45 32 32)">
            <rect x="25.5" y="4" width="13" height="56" rx="2" fill={RED} />
            <rect x="4" y="25.5" width="56" height="13" rx="2" fill={RED} />
            <rect x="28" y="6.8" width="8" height="50.4" rx="1" fill="#FFFFFF" />
            <rect x="6.8" y="28" width="50.4" height="8" rx="1" fill="#FFFFFF" />
          </g>
        </>
      );

    case "crosswalk":
      return (
        <SquarePlate>
          {/* Horizontal crosswalk lines at bottom — NOT vertical jail bars */}
          <line x1="12" y1="45" x2="52" y2="45" stroke={INK} strokeWidth="2.5" strokeDasharray="5 3" />
          <line x1="12" y1="51" x2="52" y2="51" stroke={INK} strokeWidth="2.5" strokeDasharray="5 3" />
          <PedestrianSilhouette x={32} y={29} scale={1.1} />
        </SquarePlate>
      );

    case "ra5":
      return (
        <>
          {/* Signature Nova Scotia RA-5 Overhead 'X' Crosswalk sign */}
          <rect x="3" y="11" width="58" height="42" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <rect x="6" y="14" width="52" height="36" rx="3" fill="none" stroke={INK} strokeWidth="1.1" />
          {/* Bold black X on left */}
          <path d="M12 21 L29 43 M29 21 L12 43" stroke={INK} strokeWidth="5.2" strokeLinecap="round" />
          {/* Crisp walking pedestrian on right */}
          <PedestrianSilhouette x={44.5} y={32} scale={0.95} />
        </>
      );

    case "reverselane":
      return (
        <>
          {/* Overhead lane-control gantry: Red X left, Green down-arrow right */}
          <rect x="3" y="13" width="58" height="38" rx="5" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          <line x1="32" y1="16" x2="32" y2="48" stroke="#475569" strokeWidth="1.6" />
          {/* Left panel: Red X */}
          <path d="M11.5 23.5 L24.5 40.5 M24.5 23.5 L11.5 40.5" stroke="#EF4444" strokeWidth="4.2" strokeLinecap="round" />
          {/* Right panel: Green Down Arrow */}
          <line x1="46.5" y1="22" x2="46.5" y2="36" stroke="#22C55E" strokeWidth="4.2" strokeLinecap="round" />
          <polygon points="46.5,43.5 39,33.5 54,33.5" fill="#22C55E" />
        </>
      );

    // ==================== PARKING & STOPPING ====================
    case "nopark":
      return (
        <SquarePlate>
          <text
            x="32"
            y="42.5"
            textAnchor="middle"
            fill={INK}
            fontSize="30"
            fontWeight="700"
            fontFamily="Space Grotesk, sans-serif"
          >
            P
          </text>
          <ProhibitionOverlay />
        </SquarePlate>
      );

    case "nostop":
      return (
        <SquarePlate>
          {/* Authentic Canadian RB-55: Red octagon inside red prohibition circle with \ slash */}
          <polygon
            points="27,19.5 37,19.5 44.5,27 44.5,37 37,44.5 27,44.5 19.5,37 19.5,27"
            fill={RED}
          />
          <polygon
            points="28,22 36,22 42,28 42,36 36,42 28,42 22,36 22,28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle cx="32" cy="32" r="21" fill="none" stroke={RED} strokeWidth="4.5" />
          <line x1="17.5" y1="17.5" x2="46.5" y2="46.5" stroke="#FFFFFF" strokeWidth="6.4" strokeLinecap="round" />
          <line x1="17.5" y1="17.5" x2="46.5" y2="46.5" stroke={RED} strokeWidth="4.4" strokeLinecap="round" />
        </SquarePlate>
      );

    case "accessible":
      return (
        <>
          <rect x="4" y="4" width="56" height="56" rx="6" fill={BLUE} />
          <rect x="7" y="7" width="50" height="50" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="30" cy="17.5" r="3.6" fill="#FFFFFF" />
          <path
            d="M30 22.5 V34 H41 L44.5 44.5 H48"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="30" y1="28.5" x2="38.5" y2="28.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M25.5 30 A9.5 9.5 0 1 0 38.5 41.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </>
      );

    // ==================== WARNING YELLOW DIAMONDS ====================
    case "warnrail":
      return (
        <DiamondPlate>
          {/* Canadian WA-18: vertical road crossed by diagonal railway track with cross-ties */}
          <line x1="32" y1="16" x2="32" y2="48" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
          <line x1="18" y1="39" x2="46" y2="25" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          {/* Cross-ties */}
          <line x1="21.5" y1="34.5" x2="24" y2="39.5" stroke={INK} strokeWidth="2" />
          <line x1="26.5" y1="32" x2="29" y2="37" stroke={INK} strokeWidth="2" />
          <line x1="35" y1="27.5" x2="37.5" y2="32.5" stroke={INK} strokeWidth="2" />
          <line x1="40" y1="25" x2="42.5" y2="30" stroke={INK} strokeWidth="2" />
        </DiamondPlate>
      );

    case "stopahead":
      return (
        <DiamondPlate>
          {/* Black UP arrow above true 8-sided red octagon */}
          <polygon points="32,12.5 25.5,21 30,21 30,26 34,26 34,21 38.5,21" fill={INK} />
          <polygon
            points="27.5,28.5 36.5,28.5 42.5,34.5 42.5,43.5 36.5,49.5 27.5,49.5 21.5,43.5 21.5,34.5"
            fill={RED}
            stroke={INK}
            strokeWidth="1.2"
          />
        </DiamondPlate>
      );

    case "yieldahead":
      return (
        <DiamondPlate>
          <polygon points="32,12.5 25.5,21 30,21 30,26 34,26 34,21 38.5,21" fill={INK} />
          <polygon
            points="21,29.5 43,29.5 32,49"
            fill="#FFFFFF"
            stroke={RED}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
        </DiamondPlate>
      );

    case "curve":
      return (
        <DiamondPlate>
          <path d="M27 46 V32 Q27 25 34 25 H38" fill="none" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
          <polygon points="46,25 36,18.5 36,31.5" fill={INK} />
        </DiamondPlate>
      );

    case "winding":
      return (
        <DiamondPlate>
          <path
            d="M27 47 C27 41 37 40 37 35 C37 30 27 29 27 24.5 L34 20.5"
            fill="none"
            stroke={INK}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <polygon points="40,17 29.5,17.5 35,25.5" fill={INK} />
        </DiamondPlate>
      );

    case "merge":
      return (
        <DiamondPlate>
          {/* Vertical through lane + angled merging lane from right */}
          <line x1="27" y1="47" x2="27" y2="22" stroke={INK} strokeWidth="4.4" strokeLinecap="round" />
          <polygon points="27,13.5 20.5,23.5 33.5,23.5" fill={INK} />
          <path d="M40 44 L29 31" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
        </DiamondPlate>
      );

    case "added":
      return (
        <DiamondPlate>
          {/* Two parallel upward arrows: dedicated added lane */}
          <line x1="25" y1="46" x2="25" y2="23" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="25,15.5 19.5,24 30.5,24" fill={INK} />
          <path d="M40 46 V35 Q40 31 37 28 V23" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="37,15.5 31.5,24 42.5,24" fill={INK} />
        </DiamondPlate>
      );

    case "laneends":
      return (
        <DiamondPlate>
          {/* Straight left line + right lane line narrowing smoothly INWARD toward top */}
          <line x1="25" y1="17" x2="25" y2="47" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M39 47 V36 L34 27 V17" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="32" y1="36" x2="32" y2="45" stroke={INK} strokeWidth="2" strokeDasharray="3 2.5" />
        </DiamondPlate>
      );

    case "twoway":
      return (
        <DiamondPlate>
          {/* Down on left, Up on right */}
          <line x1="25" y1="19" x2="25" y2="40" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <polygon points="25,47 19.5,38.5 30.5,38.5" fill={INK} />
          <line x1="39" y1="45" x2="39" y2="24" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <polygon points="39,17 33.5,25.5 44.5,25.5" fill={INK} />
        </DiamondPlate>
      );

    case "divided":
      return (
        <DiamondPlate>
          {/* Canadian WA-13 Divided Highway Begins: rounded median island nose at TOP */}
          <path d="M29 16 V27 Q29 31 32 31 Q35 31 35 27 V16 Z" fill={INK} />
          {/* Left opposing downward arrow curving around left of top median nose */}
          <path d="M22.5 18 V27 Q22.5 32 25.5 36 V42" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="25.5,48 21,41 30,41" fill={INK} />
          {/* Right upward arrow starting near center-bottom and curving outward to the right around top nose */}
          <path d="M38.5 46 V37 Q38.5 32 41.5 27 V22" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="41.5,16 37,23 46,23" fill={INK} />
        </DiamondPlate>
      );

    case "slip":
      return (
        <DiamondPlate>
          {/* Rear-view car silhouette + dual wavy S-skid tracks */}
          <g fill={INK}>
            <rect x="23" y="22.5" width="18" height="8" rx="2" />
            <path d="M25.5 22.5 L27.5 18 H36.5 L38.5 22.5 Z" />
            <rect x="24.5" y="30" width="3.2" height="2.8" rx="0.8" />
            <rect x="36.3" y="30" width="3.2" height="2.8" rx="0.8" />
          </g>
          <path d="M26 34 C23 38 30 41 25 46" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M38 34 C35 38 42 41 37 46" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        </DiamondPlate>
      );

    case "ped":
      return (
        <DiamondPlate>
          <PedestrianSilhouette x={32} y={32} scale={1.12} />
        </DiamondPlate>
      );

    case "signal":
      return (
        <DiamondPlate>
          <rect x="25.5" y="15" width="13" height="34" rx="3" fill={INK} />
          {/* RED top, AMBER middle, GREEN bottom */}
          <circle cx="32" cy="22" r="3.6" fill="#EF4444" />
          <circle cx="32" cy="32" r="3.6" fill="#F59E0B" />
          <circle cx="32" cy="42" r="3.6" fill="#22C55E" />
        </DiamondPlate>
      );

    case "roundwarn":
      return (
        <DiamondPlate>
          {/* Canadian WA-36: 3 curved COUNTER-CLOCKWISE arrows forming a circle */}
          <g fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round">
            <path d="M37 22 A11 11 0 0 0 22 28" />
            <path d="M22 36 A11 11 0 0 0 36 42" />
            <path d="M42 36 A11 11 0 0 0 40 24" />
          </g>
          {/* Counter-clockwise arrowheads */}
          <polygon points="19.5,31.5 19.5,24.5 25.5,28" fill={INK} />
          <polygon points="39.5,41.5 33,44.5 35.5,38" fill={INK} />
          <polygon points="37,20 43.5,23 39,27" fill={INK} />
        </DiamondPlate>
      );

    case "deer":
      return (
        <DiamondPlate>
          {/* Clean leaping deer silhouette */}
          <path
            d="M21 37 L25 32 L34 31 L39 24 L43 23 L42 26 L39 28 L38 35 L42 43 L39.5 44 L36 37 L29 37 L26 44 L23.5 43 L26 36 L21.5 41 L19.5 39.5 Z"
            fill={INK}
          />
          {/* Antlers */}
          <path d="M39 24 L37 19 M38 21.5 L40.5 19.5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </DiamondPlate>
      );

    case "bump":
      return (
        <DiamondPlate>
          {/* Smooth twin road hump profile */}
          <path
            d="M15 39 H20 Q24 27 28 36 Q32 40 36 36 Q40 27 44 39 H49 V42 H15 Z"
            fill={INK}
          />
        </DiamondPlate>
      );

    case "cyclists":
      return (
        <DiamondPlate>
          {/* Crisp bicycle silhouette */}
          <circle cx="23" cy="38" r="5.5" fill="none" stroke={INK} strokeWidth="2.4" />
          <circle cx="41" cy="38" r="5.5" fill="none" stroke={INK} strokeWidth="2.4" />
          <path d="M23 38 L30 29 H38 L41 38 M30 29 L32 38 H23 M37 25 H40.5 L38 29 M28 27 H32" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </DiamondPlate>
      );

    case "playground":
      return (
        <DiamondPlate>
          {/* Seesaw playground pictogram */}
          <polygon points="32,37 27,44 37,44" fill={INK} />
          <line x1="18" y1="39" x2="46" y2="31" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="22" cy="30" r="2.8" fill={INK} />
          <path d="M22 33 V37.5" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="42" cy="23" r="2.8" fill={INK} />
          <path d="M42 26 V31" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        </DiamondPlate>
      );

    case "hill":
      return (
        <DiamondPlate>
          {/* Sloped grade wedge + descending truck */}
          <polygon points="16,32 48,46 16,46" fill={INK} />
          <g transform="rotate(23 31 32)" fill={INK}>
            <rect x="22" y="23" width="12" height="7" rx="1.2" />
            <path d="M34.5 25 H38.5 L40 28 V30 H34.5 Z" />
            <circle cx="25" cy="31" r="2" />
            <circle cx="37" cy="31" r="2" />
          </g>
        </DiamondPlate>
      );

    case "tinter":
      return (
        <DiamondPlate>
          <line x1="18" y1="26" x2="46" y2="26" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
          <line x1="32" y1="26" x2="32" y2="46" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
        </DiamondPlate>
      );

    case "slowvehicle":
      return (
        <>
          {/* Fluorescent orange equilateral triangle with thick red reflective border */}
          <polygon
            points="32,8 58,54 6,54"
            fill="#FF5A1F"
            stroke={RED}
            strokeWidth="6.4"
            strokeLinejoin="round"
          />
        </>
      );

    // ==================== WORK ZONE ORANGE ====================
    case "worker":
      return (
        <DiamondPlate fill={ORANGE}>
          <circle cx="29" cy="21" r="3.2" fill={INK} />
          <path d="M26.5 25 L32 25 L35 32 L38 35 L36 37 L32 33 L31 44 H28.5 L28 36 L25 44 H22.5 L25.5 32 Z" fill={INK} />
          {/* Shovel & dirt mound */}
          <line x1="29" y1="29" x2="40" y2="41" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M35 45 Q40 38 46 45 Z" fill={INK} />
        </DiamondPlate>
      );

    case "flagger":
      return (
        <DiamondPlate fill={ORANGE}>
          <circle cx="28" cy="21" r="3.2" fill={INK} />
          <path d="M25 25 H31 L34 32 L32 45 H29.5 L28 36 L26 45 H23.5 L25 33 L21 37 L19.5 35 Z" fill={INK} />
          {/* Arm holding octagonal STOP paddle */}
          <line x1="31" y1="28" x2="40" y2="28" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="40" y1="26" x2="40" y2="45" stroke={INK} strokeWidth="2" />
          <polygon points="37.5,17 42.5,17 45.5,20 45.5,25 42.5,28 37.5,28 34.5,25 34.5,20" fill={RED} stroke={INK} strokeWidth="1.2" />
        </DiamondPlate>
      );

    // ==================== GUIDE & SERVICE ====================
    case "guide":
      return (
        <>
          <rect x="3" y="11" width="58" height="42" rx="5" fill={GREEN} />
          <rect x="6" y="14" width="52" height="36" rx="3" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          {/* Route shield badge */}
          <rect x="10" y="18" width="17" height="11" rx="2" fill="#FFFFFF" />
          <text x="18.5" y="26.2" textAnchor="middle" fill={INK} fontSize="7.8" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            {province === "on" ? "401" : "111"}
          </text>
          {/* Exit arrow top right */}
          <path d="M44 27 L51 20 M45.5 20 H51 V25.5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <text x="32" y="42.5" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.3">
            {province === "on" ? "TORONTO" : "DARTMOUTH"}
          </text>
        </>
      );

    case "hospital":
      return (
        <>
          <rect x="4" y="4" width="56" height="56" rx="6" fill={BLUE} />
          <rect x="7" y="7" width="50" height="50" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          <text
            x="32"
            y="45"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="36"
            fontWeight="700"
            fontFamily="Space Grotesk, sans-serif"
          >
            H
          </text>
        </>
      );

    // ==================== GREEN CIRCLE MANDATORY / PERMISSIVE ====================
    case "straightonly":
      return (
        <GreenCirclePlate>
          <line x1="32" y1="46" x2="32" y2="25" stroke={INK} strokeWidth="4.6" strokeLinecap="round" />
          <polygon points="32,16.5 24.5,27 39.5,27" fill={INK} />
        </GreenCirclePlate>
      );

    case "leftonly":
      return (
        <GreenCirclePlate>
          <path d="M38 45 V30 Q38 25 33 25 H24.5" fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="16.5,25 26.5,18.5 26.5,31.5" fill={INK} />
        </GreenCirclePlate>
      );

    case "rightonly":
      return (
        <GreenCirclePlate>
          <path d="M26 45 V30 Q26 25 31 25 H39.5" fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="47.5,25 37.5,18.5 37.5,31.5" fill={INK} />
        </GreenCirclePlate>
      );

    case "straightright":
      return (
        <GreenCirclePlate>
          <line x1="26" y1="45.5" x2="26" y2="24" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <polygon points="26,16.5 20,25.5 32,25.5" fill={INK} />
          <path d="M26 36 Q26 30 33 30 H39" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="46.5,30 37.5,24.5 37.5,35.5" fill={INK} />
        </GreenCirclePlate>
      );

    case "passpermitted":
      return (
        <GreenCirclePlate>
          {/* Green-circle permissive passing: two vehicles separated by dashed passing lane */}
          <line x1="32" y1="18" x2="32" y2="46" stroke={INK} strokeWidth="1.8" strokeDasharray="4 3" />
          <g fill={INK}>
            <rect x="17" y="29" width="11" height="9" rx="1.8" />
            <path d="M18.6 29 L20.2 24.6 H24.8 L26.4 29 Z" />
            <rect x="18.2" y="37.6" width="2.5" height="2.8" rx="0.7" />
            <rect x="24.3" y="37.6" width="2.5" height="2.8" rx="0.7" />

            <rect x="36" y="29" width="11" height="9" rx="1.8" />
            <path d="M37.6 29 L39.2 24.6 H43.8 L45.4 29 Z" />
            <rect x="37.2" y="37.6" width="2.5" height="2.8" rx="0.7" />
            <rect x="43.3" y="37.6" width="2.5" height="2.8" rx="0.7" />
          </g>
          <path d="M22.5 22.5 Q22.5 18.5 27.5 18.5 H29" fill="none" stroke={GREEN} strokeWidth="2.4" strokeLinecap="round" />
        </GreenCirclePlate>
      );

    // ==================== ADDITIONAL REGULATORY / LANE CONTROL ====================
    case "busyield":
      return (
        <>
          <rect x="5" y="4" width="54" height="56" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          {/* Mini red Yield triangle top-left */}
          <polygon points="10,10 31,10 20.5,28" fill="#FFFFFF" stroke={RED} strokeWidth="3.2" strokeLinejoin="round" />
          <text x="20.5" y="16.5" textAnchor="middle" fill={RED} fontSize="4.6" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            YIELD
          </text>
          {/* Transit bus silhouette top-right */}
          <g fill={INK} transform="translate(33 10)">
            <rect x="0" y="2" width="19" height="17" rx="3" />
            <rect x="2.2" y="4.5" width="14.6" height="6.5" rx="1.2" fill="#FFFFFF" />
            <circle cx="4.5" cy="14.5" r="1.4" fill="#FFFFFF" />
            <circle cx="14.5" cy="14.5" r="1.4" fill="#FFFFFF" />
            <rect x="2" y="19" width="3.5" height="2.5" rx="0.8" />
            <rect x="13.5" y="19" width="3.5" height="2.5" rx="0.8" />
          </g>
          <line x1="9" y1="36" x2="55" y2="36" stroke="#CBD5E1" strokeWidth="1" />
          <text x="32" y="45" textAnchor="middle" fill={INK} fontSize="7.8" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            YIELD TO
          </text>
          <text x="32" y="54" textAnchor="middle" fill={INK} fontSize={province === "on" ? "6.6" : "7.8"} fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            {province === "on" ? "TRANSIT BUS" : "BUS (≤60)"}
          </text>
        </>
      );

    case "twowayturn":
      return (
        <SquarePlate>
          {/* Left-turning arrows for both directions sharing the centre lane */}
          <path d="M23 47 V33 Q23 26 16 26 H13" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <polygon points="9.5,26 16.5,21 16.5,31" fill={INK} />
          <path d="M41 17 V31 Q41 38 48 38 H51" fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
          <polygon points="54.5,38 47.5,33 47.5,43" fill={INK} />
          <text x="32" y="16" textAnchor="middle" fill={INK} fontSize="5.6" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            ONLY
          </text>
          <text x="32" y="53" textAnchor="middle" fill={INK} fontSize="5.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            CENTRE LANE
          </text>
        </SquarePlate>
      );

    case "reservedlane":
      return (
        <>
          <rect x="6" y="4" width="52" height="56" rx="5" fill={INK} />
          <rect x="9" y="7" width="46" height="50" rx="3" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
          {/* Authentic Canadian white diamond reserved lane marker */}
          <polygon points="32,12 45,25 32,38 19,25" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinejoin="round" />
          <text x="32" y="46.5" textAnchor="middle" fill="#FFFFFF" fontSize="6.6" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.4">
            HOV / BUS
          </text>
          <text x="32" y="54" textAnchor="middle" fill="#CBD5E1" fontSize="5.8" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            ONLY
          </text>
        </>
      );

    // ==================== ADDITIONAL WARNING / ADVISORY / SCHOOL ====================
    case "dividedends":
      return (
        <DiamondPlate>
          {/* Canadian WA-14 Divided Highway Ends: rounded median island nose at BOTTOM; left down, right up */}
          <path d="M29 48 V37 Q29 33 32 33 Q35 33 35 37 V48 Z" fill={INK} />
          {/* Left opposing downward arrow starting near centre-top, curving left around bottom median nose */}
          <path d="M25.5 18 V27 Q25.5 32 22.5 36 V42" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="22.5,48 18,41 27,41" fill={INK} />
          {/* Right upward arrow starting outside bottom median nose, curving inward toward centre-top */}
          <path d="M41.5 46 V37 Q41.5 32 38.5 27 V22" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="38.5,16 34,23 43,23" fill={INK} />
        </DiamondPlate>
      );

    case "narrowbridge":
      return (
        <DiamondPlate>
          {/* Converging bridge walls */}
          <path d="M22 46 V37 L27 29 V18" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42 46 V37 L37 29 V18" fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="20" y1="22" x2="25" y2="22" stroke={INK} strokeWidth="2" />
          <line x1="39" y1="22" x2="44" y2="22" stroke={INK} strokeWidth="2" />
        </DiamondPlate>
      );

    case "advisory40":
      return (
        <>
          <rect x="8" y="8" width="48" height="48" rx="5" fill={YELLOW} stroke={INK} strokeWidth="2.4" />
          <rect x="11.2" y="11.2" width="41.6" height="41.6" rx="3" fill="none" stroke={INK} strokeWidth="1.2" />
          <text
            x="32"
            y="38.5"
            textAnchor="middle"
            fill={INK}
            fontSize="24"
            fontWeight="700"
            fontFamily="Space Grotesk, Inter, sans-serif"
          >
            40
          </text>
          <text
            x="32"
            y="49"
            textAnchor="middle"
            fill={INK}
            fontSize="7.4"
            fontWeight="700"
            fontFamily="Space Grotesk, Inter, sans-serif"
            letterSpacing="0.3"
          >
            km/h
          </text>
        </>
      );

    case "schoolcrosswalk":
      return (
        <>
          <polygon
            points="32,5 57,22 52,58 12,58 7,22"
            fill={SCHOOL_YG}
            stroke={INK}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon
            points="32,8.8 53.5,23.6 49.2,54.8 14.8,54.8 10.5,23.6"
            fill="none"
            stroke={INK}
            strokeWidth="1.1"
          />
          {/* Crosswalk horizontal dashed lines */}
          <line x1="16" y1="45" x2="48" y2="45" stroke={INK} strokeWidth="2.2" strokeDasharray="4.5 2.5" />
          <line x1="16" y1="50.5" x2="48" y2="50.5" stroke={INK} strokeWidth="2.2" strokeDasharray="4.5 2.5" />
          {/* Two children crossing */}
          <g fill={INK} transform="translate(24, 32) scale(0.76)">
            <circle cx="0" cy="-12" r="3.1" />
            <path d="M-2 -8.2 L2.5 -8.2 L4.2 -1 L7.8 2.5 L6.2 4.2 L2.4 0.8 L1.8 5.2 L5.5 13 L2.8 13.8 L-0.5 7 L-3.4 13.8 L-6 12.8 L-2.4 3.5 L-2.8 -3 L-6.2 0.8 L-7.8 -1 L-3.4 -6.8 Z" />
          </g>
          <g fill={INK} transform="translate(39, 34.5) scale(0.62)">
            <circle cx="0" cy="-12" r="3.2" />
            <path d="M-2 -8.2 L2.5 -8.2 L4.2 -1 L7.8 2.5 L6.2 4.2 L2.4 0.8 L1.8 5.2 L5.5 13 L2.8 13.8 L-0.5 7 L-3.4 13.8 L-6 12.8 L-2.4 3.5 L-2.8 -3 L-6.2 0.8 L-7.8 -1 L-3.4 -6.8 Z" />
          </g>
        </>
      );

    // ==================== ONTARIO / TORONTO SIGNS ====================
    case "pxo":
      return (
        <>
          {/* Ontario Pedestrian Crossover (PXO) upright white/black plate */}
          <rect x="10" y="3" width="44" height="58" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <rect x="12.8" y="5.8" width="38.4" height="52.4" rx="2.2" fill="none" stroke={INK} strokeWidth="1" />
          {/* Overhead bold X mark */}
          <path d="M22 10 L42 26 M42 10 L22 26" stroke={INK} strokeWidth="4.4" strokeLinecap="round" />
          {/* Pedestrian silhouette */}
          <PedestrianSilhouette x={32} y={37} scale={0.86} />
          {/* STOP bar */}
          <rect x="14.5" y="49" width="35" height="9" rx="1.6" fill={INK} />
          <text x="32" y="55.8" textAnchor="middle" fill="#FFFFFF" fontSize="6.7" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.5">
            STOP
          </text>
        </>
      );

    case "nostanding":
      return (
        <>
          {/* Toronto No Standing red/white curb plate (no explanatory text on face) */}
          <rect x="11" y="3" width="42" height="58" rx="4" fill="#FFFFFF" stroke={RED} strokeWidth="2.6" />
          <rect x="14" y="6" width="36" height="52" rx="2.2" fill="none" stroke={RED} strokeWidth="1.2" />
          <text x="32" y="19.5" textAnchor="middle" fill={RED} fontSize="11.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            NO
          </text>
          <text x="32" y="32" textAnchor="middle" fill={RED} fontSize="7.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.1">
            STANDING
          </text>
          <line x1="20" y1="45" x2="44" y2="45" stroke={RED} strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="15.5,45 22,40.5 22,49.5" fill={RED} />
          <polygon points="48.5,45 42,40.5 42,49.5" fill={RED} />
        </>
      );

    case "communitysafety":
      return (
        <>
          <rect x="9" y="3" width="46" height="58" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <rect x="12" y="6" width="40" height="52" rx="2.2" fill="none" stroke={INK} strokeWidth="1" />
          <text x="32" y="17.5" textAnchor="middle" fill={INK} fontSize="6.1" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            COMMUNITY
          </text>
          <text x="32" y="27" textAnchor="middle" fill={INK} fontSize="8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.2">
            SAFETY
          </text>
          <text x="32" y="36" textAnchor="middle" fill={INK} fontSize="8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.4">
            ZONE
          </text>
          <rect x="13" y="40.5" width="38" height="16.5" rx="1.8" fill={INK} />
          <text x="32" y="47.5" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.3">
            FINES
          </text>
          <text x="32" y="54.2" textAnchor="middle" fill="#FACC15" fontSize="5.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.2">
            INCREASED
          </text>
        </>
      );

    case "hov":
      return (
        <>
          {/* Ontario 400-series HOV 2+ regulatory plate */}
          <rect x="9" y="3" width="46" height="58" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          <rect x="11.5" y="5.5" width="41" height="23" rx="2" fill={INK} />
          <polygon points="32,8.5 41.5,17 32,25.5 22.5,17" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
          <text x="32" y="39.5" textAnchor="middle" fill={INK} fontSize="11.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.5">
            HOV
          </text>
          <rect x="19" y="43.5" width="26" height="12.5" rx="2.5" fill={GREEN} />
          <text x="32" y="52.7" textAnchor="middle" fill="#FFFFFF" fontSize="9.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            2+
          </text>
        </>
      );

    case "streetcar":
      return (
        <DiamondPlate>
          {/* Pantograph wires above streetcar */}
          <path d="M27 21 L32 16 L37 21 M25 16 H39" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Streetcar front body */}
          <rect x="23" y="21.5" width="18" height="19" rx="3" fill={INK} />
          <rect x="25.5" y="24" width="13" height="7" rx="1.2" fill={YELLOW} />
          <line x1="32" y1="24" x2="32" y2="31" stroke={INK} strokeWidth="1.2" />
          <circle cx="32" cy="35.5" r="2.2" fill={YELLOW} />
          {/* Twin steel rails underneath */}
          <line x1="25" y1="41" x2="21" y2="48" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="39" y1="41" x2="43" y2="48" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="22" y1="44.5" x2="42" y2="44.5" stroke={INK} strokeWidth="1.4" />
        </DiamondPlate>
      );

    case "hwy401":
      return (
        <>
          {/* Authentic Ontario King's Highway crown shield */}
          <path
            d="M14 14 H50 V34 C50 47 41 55 32 59 C23 55 14 47 14 34 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M17 17 H47 V33.5 C47 44.5 39.5 51.5 32 55.2 C24.5 51.5 17 44.5 17 33.5 Z" fill="none" stroke={INK} strokeWidth="1" />
          {/* Crown silhouette sitting atop shield */}
          <path
            d="M21 15 L23 8 L27.5 11.5 L32 6.5 L36.5 11.5 L41 8 L43 15 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <text x="32" y="25.5" textAnchor="middle" fill={INK} fontSize="5.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.4">
            ONTARIO
          </text>
          <text x="32" y="42.5" textAnchor="middle" fill={INK} fontSize="16" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            401
          </text>
        </>
      );

    case "toll407":
      return (
        <>
          {/* Highway 407 ETR Express Toll shield */}
          <rect x="7" y="6" width="50" height="52" rx="7" fill={BLUE} stroke="#FFFFFF" strokeWidth="1.6" />
          <rect x="9.5" y="8.5" width="45" height="47" rx="5" fill="none" stroke="#FACC15" strokeWidth="1.6" />
          <rect x="12" y="11" width="40" height="10" rx="2" fill="#FACC15" />
          <text x="32" y="18.6" textAnchor="middle" fill={INK} fontSize="6.8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.5">
            TOLL
          </text>
          <text x="32" y="38.5" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            407
          </text>
          <text x="32" y="49.5" textAnchor="middle" fill="#FDE047" fontSize="8.8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.8">
            ETR
          </text>
        </>
      );

    case "edr":
      return (
        <>
          {/* Ontario Emergency Detour Route (EDR) */}
          <rect x="6" y="4" width="52" height="56" rx="5" fill="#1E293B" stroke={INK} strokeWidth="2.2" />
          <rect x="9" y="7" width="46" height="50" rx="3" fill="none" stroke={YELLOW} strokeWidth="1.8" />
          <rect x="11.5" y="10" width="41" height="11" rx="2" fill={YELLOW} />
          <text x="32" y="17.8" textAnchor="middle" fill={INK} fontSize="5.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.2">
            EMERG. DETOUR
          </text>
          <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.6">
            EDR
          </text>
          <path d="M21 47 H37 V43 L46 49 L37 55 V51 H21 Z" fill={YELLOW} />
        </>
      );

    case "nobikes":
      return (
        <SquarePlate>
          {/* Crisp bicycle silhouette inside red prohibition overlay */}
          <g fill="none" stroke={INK} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="22.5" cy="37.5" r="5.5" />
            <circle cx="41.5" cy="37.5" r="5.5" />
            <path d="M22.5 37.5 L29.5 28 H37.5 L41.5 37.5 M29.5 28 L31.5 37.5 H22.5 M36.5 24 H40 L37.5 28 M27.5 26 H31.5" />
          </g>
          <ProhibitionOverlay />
        </SquarePlate>
      );

    case "snowroute":
      return (
        <>
          <rect x="10" y="3" width="44" height="58" rx="4" fill="#FFFFFF" stroke={INK} strokeWidth="2.4" />
          {/* Crisp blue snowflake glyph */}
          <g transform="translate(32 16.5)" stroke={BLUE} strokeWidth="1.9" strokeLinecap="round">
            <line x1="0" y1="-7.5" x2="0" y2="7.5" />
            <line x1="-6.5" y1="-3.7" x2="6.5" y2="3.7" />
            <line x1="-6.5" y1="3.7" x2="6.5" y2="-3.7" />
            <circle cx="0" cy="0" r="2" fill={BLUE} stroke="none" />
          </g>
          <text x="32" y="31.5" textAnchor="middle" fill={INK} fontSize="7.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.3">
            SNOW
          </text>
          <text x="32" y="39.5" textAnchor="middle" fill={INK} fontSize="7.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.3">
            ROUTE
          </text>
          <rect x="13" y="43.5" width="38" height="14" rx="1.8" fill={RED} />
          <text x="32" y="49.7" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.2">
            NO
          </text>
          <text x="32" y="55.6" textAnchor="middle" fill="#FFFFFF" fontSize="5.3" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.1">
            PARKING
          </text>
        </>
      );

    default:
      return (
        <SquarePlate>
          <text x="32" y="37" textAnchor="middle" fill={INK} fontSize="14" fontWeight="700">
            ?
          </text>
        </SquarePlate>
      );
  }
}

export function SignSvg({
  id,
  size = 56,
  className = "",
  province = "ns",
}: {
  id: string;
  size?: number;
  className?: string;
  province?: ProvinceId;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <SignFace id={id} province={province} />
    </svg>
  );
}
