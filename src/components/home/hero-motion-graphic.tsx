"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Vec2 = { x: number; y: number };
type ProjectedVertex = Vec2 & { scale: number; depth: number };
type ProjectedEdge = { a: Vec2; b: Vec2 };
type TetraGeometry = {
  vertices: ProjectedVertex[];
  edges: ProjectedEdge[];
  innerEdges: ProjectedEdge[];
  faces: string[];
  pulses: Vec2[];
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  phase: number;
};

type Tone = "pearl" | "silver";

// Exact colors read from the rendered GitHub activity section at
// https://ashutoshsao.com/ (dark theme): the five contribution levels, the
// section accent, ink, muted copy, divider line, page background, and the
// contribution square outline.
const ACTIVITY = {
  bg: "#111113",
  ink: "#e8e8e4",
  muted: "#a3a3ab",
  line: "#262629",
  accent: "#93a5f5",
  level0: "#202024",
  level1: "#2c3860",
  level2: "#43549b",
  level3: "#6a7fd6",
  level4: "#a3b3ff",
  squareOutline: "rgba(0, 0, 0, 0.08)",
} as const;

const ACTIVITY_LEVELS = [
  ACTIVITY.level0,
  ACTIVITY.level1,
  ACTIVITY.level2,
  ACTIVITY.level3,
  ACTIVITY.level4,
] as const;

// The existing two-tone system is remapped onto the activity palette: "pearl"
// carries the neutral ink/grey family and "silver" carries periwinkle geometry.
const SHADES = {
  pearl: ACTIVITY.ink,
  pearlSoft: ACTIVITY.muted,
  pearlDim: ACTIVITY.line,
  silver: ACTIVITY.accent,
  silverSoft: ACTIVITY.level4,
  silverDim: ACTIVITY.level3,
} as const;

// Canvas particles use exact RGB channel triples matching the palette hexes.
const PARTICLE_RGB = {
  ink: "232, 232, 228",
  muted: "163, 163, 171",
  accent: "147, 165, 245",
  level4: "163, 179, 255",
  level3: "106, 127, 214",
} as const;

const PARTICLE_COLORS = [
  PARTICLE_RGB.ink,
  PARTICLE_RGB.ink,
  PARTICLE_RGB.ink,
  PARTICLE_RGB.muted,
  PARTICLE_RGB.accent,
  PARTICLE_RGB.level4,
  PARTICLE_RGB.level3,
] as const;

const TETRA_CX = 722;
const TETRA_CY = 130;
const TETRA_SIZE = 118;
const TETRA_FOCAL = 560;

const TETRA_BASE: ReadonlyArray<readonly [number, number, number]> = [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
];

const TETRA_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];

const TETRA_FACES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1, 2],
  [0, 1, 3],
  [0, 2, 3],
  [1, 2, 3],
];

function projectVertices(
  time: number,
  scaleMultiplier: number,
  yawOffset: number,
): ProjectedVertex[] {
  const yaw = 0.78 + time * 0.15 + yawOffset;
  const pitch = -0.35 + Math.sin(time * 0.21) * 0.08;
  const roll = 0.12 * Math.sin(time * 0.17 + 0.6);
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);
  const cosRoll = Math.cos(roll);
  const sinRoll = Math.sin(roll);
  const radius = (TETRA_SIZE / Math.sqrt(3)) * scaleMultiplier;

  return TETRA_BASE.map(([bx, by, bz]) => {
    const x = bx * radius;
    const y = by * radius;
    const z = bz * radius;
    const y1 = y * cosPitch - z * sinPitch;
    const z1 = y * sinPitch + z * cosPitch;
    const x2 = x * cosYaw + z1 * sinYaw;
    const z2 = -x * sinYaw + z1 * cosYaw;
    const x3 = x2 * cosRoll - y1 * sinRoll;
    const y3 = x2 * sinRoll + y1 * cosRoll;
    const perspective = TETRA_FOCAL / (TETRA_FOCAL + z2);
    return {
      x: Number((TETRA_CX + x3 * perspective).toFixed(2)),
      y: Number((TETRA_CY + y3 * perspective).toFixed(2)),
      scale: perspective,
      depth: z2,
    };
  });
}

function toEdge(vertices: ProjectedVertex[], pair: readonly [number, number]): ProjectedEdge {
  const a = vertices[pair[0]]!;
  const b = vertices[pair[1]]!;
  return { a: { x: a.x, y: a.y }, b: { x: b.x, y: b.y } };
}

function facePoints(vertices: ProjectedVertex[], indexes: readonly [number, number, number]): string {
  return indexes
    .map((index) => {
      const vertex = vertices[index]!;
      return `${vertex.x.toFixed(2)},${vertex.y.toFixed(2)}`;
    })
    .join(" ");
}

function tetrahedronGeometry(time: number): TetraGeometry {
  const vertices = projectVertices(time, 1, 0);
  const innerVertices = projectVertices(time, 0.42, 0.62);

  const edgePulse = (edgeIndex: number, speed: number, phase: number): Vec2 => {
    const edge = TETRA_EDGES[edgeIndex]!;
    const a = vertices[edge[0]]!;
    const b = vertices[edge[1]]!;
    const t = 0.14 + 0.72 * (0.5 + 0.5 * Math.sin(time * speed + phase));
    return {
      x: Number((a.x + (b.x - a.x) * t).toFixed(2)),
      y: Number((a.y + (b.y - a.y) * t).toFixed(2)),
    };
  };

  return {
    vertices,
    edges: TETRA_EDGES.map((pair) => toEdge(vertices, pair)),
    innerEdges: TETRA_EDGES.map((pair) => toEdge(innerVertices, pair)),
    faces: TETRA_FACES.map((face) => facePoints(vertices, face)),
    pulses: [edgePulse(0, 0.9, 0), edgePulse(5, 0.72, 1.2)],
  };
}

function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const INITIAL_TETRA = tetrahedronGeometry(0);

const TONE_COLORS: Record<Tone, { bright: string; node: string; fill: string; glow: string }> = {
  pearl: {
    bright: ACTIVITY.ink,
    node: ACTIVITY.muted,
    fill: ACTIVITY.level0,
    glow: ACTIVITY.muted,
  },
  silver: {
    bright: ACTIVITY.level4,
    node: ACTIVITY.accent,
    fill: ACTIVITY.bg,
    glow: ACTIVITY.accent,
  },
};

const GRID_TONES: Record<Tone, { line: string }> = {
  pearl: { line: ACTIVITY.muted },
  silver: { line: ACTIVITY.accent },
};

function gridHash(a: number, b: number, seed: number): number {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967295;
}

// Picks a contribution-level color from the five-step activity ramp, weighted
// toward the calmer low levels with occasional bright cells.
function gridLevelFill(col: number, row: number, seed: number, salt: number): string {
  const pick = gridHash(col, row, seed + salt);
  const index = Math.min(
    ACTIVITY_LEVELS.length - 1,
    Math.floor(pick * pick * ACTIVITY_LEVELS.length),
  );
  return ACTIVITY_LEVELS[index]!;
}

// Neural network
type NetworkLayer = {
  x: number;
  ys: readonly number[];
  tone: Tone;
  radius: number;
};

const NN_LAYERS: readonly NetworkLayer[] = [
  { x: -64, ys: [116, 156, 196], tone: "silver", radius: 3.3 },
  { x: 12, ys: [88, 120, 152, 184, 216], tone: "pearl", radius: 3.5 },
  { x: 88, ys: [62, 94, 126, 158, 190, 222, 246], tone: "silver", radius: 3.7 },
  { x: 166, ys: [84, 116, 148, 180, 212], tone: "pearl", radius: 3.7 },
  { x: 240, ys: [112, 150, 188, 224], tone: "pearl", radius: 4.2 },
];

const NN_EDGE_STROKES = [
  ACTIVITY.muted,
  ACTIVITY.accent,
  ACTIVITY.ink,
  ACTIVITY.level3,
] as const;

type NetworkSpark = {
  layer: number;
  from: number;
  to: number;
  duration: number;
  delay: number;
  tone: Tone;
};

const NN_SPARKS: readonly NetworkSpark[] = [
  { layer: 0, from: 0, to: 1, duration: 3.6, delay: 0.2, tone: "pearl" },
  { layer: 0, from: 2, to: 3, duration: 4.1, delay: 1.4, tone: "silver" },
  { layer: 1, from: 1, to: 2, duration: 3.1, delay: 0.7, tone: "pearl" },
  { layer: 1, from: 4, to: 5, duration: 4.4, delay: 2.2, tone: "pearl" },
  { layer: 1, from: 3, to: 1, duration: 3.8, delay: 1.9, tone: "silver" },
  { layer: 2, from: 2, to: 1, duration: 2.9, delay: 0.9, tone: "silver" },
  { layer: 2, from: 5, to: 3, duration: 3.6, delay: 0.3, tone: "pearl" },
  { layer: 2, from: 1, to: 4, duration: 4.2, delay: 2.6, tone: "pearl" },
  { layer: 2, from: 6, to: 4, duration: 4, delay: 1.6, tone: "silver" },
  { layer: 3, from: 0, to: 0, duration: 3.5, delay: 1.1, tone: "silver" },
  { layer: 3, from: 3, to: 2, duration: 3.2, delay: 2, tone: "pearl" },
  { layer: 3, from: 4, to: 3, duration: 3.9, delay: 0.5, tone: "silver" },
];

// Self-attention matrix
const ATTENTION_VALUES: readonly (readonly number[])[] = [
  [0.95],
  [0.58, 0.82],
  [0.44, 0.26, 0.78],
  [0.54, 0.2, 0.32, 0.84],
  [0.72, 0.16, 0.22, 0.3, 0.7],
  [0.36, 0.24, 0.46, 0.18, 0.38, 0.8],
  [0.86, 0.22, 0.14, 0.28, 0.2, 0.4, 0.92],
];

// Buckets the attention weights onto the five exact contribution levels, so
// stronger weights read like stronger activity cells.
function attentionLevelColor(value: number): string {
  if (value < 0.22) return ACTIVITY.level0;
  if (value < 0.27) return ACTIVITY.level1;
  if (value < 0.4) return ACTIVITY.level2;
  if (value < 0.78) return ACTIVITY.level3;
  return ACTIVITY.level4;
}

const ATTENTION_COLORS = ATTENTION_VALUES.map((row) =>
  row.map((value) => attentionLevelColor(value)),
);

// Next-token prediction
const ATTENTION_ORIGIN = { x: 330, y: 76, size: 18, pitch: 21 } as const;

const PROMPT_TOKENS = [
  { text: "The", width: 42 },
  { text: "cat", width: 40 },
  { text: "sat", width: 40 },
  { text: "on", width: 34 },
] as const;

const PROMPT_TOKEN_LAYOUT = (() => {
  let cursor = 322;
  return PROMPT_TOKENS.map((token) => {
    const x = cursor;
    cursor += token.width + 6;
    return { ...token, x };
  });
})();

const TARGET_SLOT = { x: 510, y: 348, width: 34, height: 28 } as const;

const NEXT_TOKEN_CANDIDATES = [
  { token: "mat", probability: 0.64, bar: "url(#hm-bar-pearl)", text: SHADES.pearl, opacity: 1 },
  { token: "rug", probability: 0.19, bar: "url(#hm-bar-silver)", text: SHADES.silver, opacity: 0.86 },
  { token: "sofa", probability: 0.11, bar: "url(#hm-bar-pearl)", text: SHADES.pearlSoft, opacity: 0.68 },
  { token: "floor", probability: 0.06, bar: "url(#hm-bar-silver)", text: SHADES.silverSoft, opacity: 0.52 },
] as const;

// Gradient descent
const LOSS_CENTER = { x: 138, y: 426 } as const;

const LOSS_CONTOURS = [
  { rx: 112, ry: 52, opacity: 0.5, color: ACTIVITY.level1, width: 0.9 },
  { rx: 94, ry: 43, opacity: 0.48, color: ACTIVITY.level2, width: 0.9 },
  { rx: 76, ry: 34.5, opacity: 0.48, color: ACTIVITY.level3, width: 0.95 },
  { rx: 59, ry: 26.5, opacity: 0.5, color: ACTIVITY.accent, width: 1 },
  { rx: 43, ry: 19, opacity: 0.54, color: ACTIVITY.level4, width: 1.05 },
  { rx: 28, ry: 12, opacity: 0.64, color: ACTIVITY.muted, width: 1.05 },
  { rx: 14, ry: 6, opacity: 0.75, color: ACTIVITY.ink, width: 1 },
] as const;

const DESCENT_PATH =
  "M64 407 C 78 414 88 422 104 421 C 118 420 126 427 138 426";

const DESCENT_STEPS = [
  { x: 64, y: 407, r: 2.8 },
  { x: 86, y: 420, r: 2.4 },
  { x: 107, y: 421, r: 2.1 },
  { x: 125, y: 425, r: 1.9 },
] as const;

// Agent loop
const AGENT_CENTER = { x: 784, y: 378, radius: 50 } as const;

const AGENT_STAGES = [
  { label: "PLAN", angle: -90, dx: 15, dy: -3, anchor: "start" },
  { label: "ACT", angle: 0, dx: 15, dy: 3, anchor: "start" },
  { label: "OBSERVE", angle: 90, dx: 0, dy: 22, anchor: "middle" },
  { label: "REFLECT", angle: 180, dx: -15, dy: 3, anchor: "end" },
] as const;

const AGENT_NODES = AGENT_STAGES.map((stage) => {
  const radians = (stage.angle * Math.PI) / 180;
  return {
    ...stage,
    x: AGENT_CENTER.x + Math.cos(radians) * AGENT_CENTER.radius,
    y: AGENT_CENTER.y + Math.sin(radians) * AGENT_CENTER.radius,
  };
});

// Pearl orb
const ORB_CENTER = { x: 864, y: 180 } as const;

const SPARKLES = [
  { x: -84, y: 86, r: 1.3, tone: "silver", delay: 0.2 },
  { x: -46, y: 330, r: 1.1, tone: "pearl", delay: 1.9 },
  { x: 40, y: 34, r: 1.2, tone: "pearl", delay: 1.3 },
  { x: 238, y: 30, r: 1.1, tone: "silver", delay: 2.1 },
  { x: 300, y: 294, r: 1.4, tone: "pearl", delay: 0.7 },
  { x: 486, y: 52, r: 1.2, tone: "silver", delay: 1.8 },
  { x: 592, y: 86, r: 1.3, tone: "pearl", delay: 2.6 },
  { x: 604, y: 226, r: 1.2, tone: "silver", delay: 0.4 },
  { x: 622, y: 468, r: 1.3, tone: "pearl", delay: 1.5 },
  { x: 616, y: 316, r: 1.2, tone: "silver", delay: 2.2 },
  { x: 844, y: 286, r: 1.3, tone: "pearl", delay: 1.1 },
  { x: 940, y: 112, r: 1.2, tone: "silver", delay: 2.9 },
  { x: 760, y: 468, r: 1.1, tone: "pearl", delay: 2.5 },
  { x: 278, y: 448, r: 1.1, tone: "pearl", delay: 1.6 },
  { x: 158, y: 474, r: 1.2, tone: "silver", delay: 0.3 },
  { x: 548, y: 470, r: 1.1, tone: "pearl", delay: 2.8 },
  { x: 418, y: 462, r: 1.1, tone: "silver", delay: 1.2 },
  { x: 46, y: 424, r: 1.1, tone: "pearl", delay: 2.4 },
  { x: 900, y: 408, r: 1.2, tone: "silver", delay: 0.9 },
  { x: 956, y: 256, r: 1.1, tone: "pearl", delay: 1.7 },
  { x: 470, y: 284, r: 1.2, tone: "silver", delay: 0.8 },
  { x: 336, y: 188, r: 1.1, tone: "pearl", delay: 2.3 },
] as const satisfies ReadonlyArray<{
  x: number;
  y: number;
  r: number;
  tone: Tone;
  delay: number;
}>;

const PLUS_MARKS = [
  { x: -88, y: 228 },
  { x: 294, y: 308 },
  { x: 594, y: 42 },
  { x: 842, y: 276 },
  { x: 642, y: 474 },
  { x: 950, y: 136 },
  { x: 300, y: 474 },
] as const;

function SceneLabel({
  x,
  y,
  tone = "pearl",
  anchor = "start",
  children,
}: {
  x: number;
  y: number;
  tone?: Tone;
  anchor?: "start" | "middle" | "end";
  children: ReactNode;
}) {
  const color = TONE_COLORS[tone].bright;
  return (
    <g>
      {anchor === "start" ? (
        <circle cx={x - 11} cy={y - 3.4} r="2.2" fill={color} opacity="0.9" />
      ) : null}
      <text x={x} y={y} textAnchor={anchor} className="hm-label" fill={color} fillOpacity="0.82">
        {children}
      </text>
    </g>
  );
}

function GridPatch({
  x,
  y,
  cols,
  rows,
  cell,
  tone = "pearl",
  seed = 1,
  opacity = 1,
  cross = false,
}: {
  x: number;
  y: number;
  cols: number;
  rows: number;
  cell: number;
  tone?: Tone;
  seed?: number;
  opacity?: number;
  cross?: boolean;
}) {
  const palette = GRID_TONES[tone];
  const width = cols * cell;
  const height = rows * cell;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const radius = Math.sqrt((width * width + height * height) / 4);
  const baseLine = tone === "pearl" ? 0.34 : 0.28;

  const active: boolean[][] = [];
  for (let row = 0; row < rows; row += 1) {
    const activeRow: boolean[] = [];
    for (let col = 0; col < cols; col += 1) {
      const nx = ((col + 0.5) / cols) * 2 - 1;
      const ny = ((row + 0.5) / rows) * 2 - 1;
      const radial = 1 - Math.min(1, Math.sqrt(nx * nx + ny * ny) / 1.35);
      const region = gridHash(Math.floor(col / 3), Math.floor(row / 3), seed + 37);
      const block = gridHash(Math.floor(col / 2), Math.floor(row / 2), seed + 19);
      const noise = gridHash(col, row, seed + 7);
      activeRow.push(
        region > 0.1 && block > 0.16 && noise < 0.2 + radial * 0.8,
      );
    }
    active.push(activeRow);
  }

  const fadeAt = (px: number, py: number) => {
    const dx = (px - centerX) / radius;
    const dy = (py - centerY) / radius;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return Math.max(0.2, 1 - distance * distance * 0.6);
  };

  const fills: ReactNode[] = [];
  const accents: ReactNode[] = [];
  const verticals: ReactNode[] = [];
  const horizontals: ReactNode[] = [];
  const dots: ReactNode[] = [];
  const extensions: ReactNode[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (!active[row]?.[col]) continue;
      const h = gridHash(col, row, seed + 29);
      if (h < 0.86) continue;
      fills.push(
        <rect
          key={`grid-fill-${seed}-${col}-${row}`}
          x={x + col * cell + 1.4}
          y={y + row * cell + 1.4}
          width={cell - 2.8}
          height={cell - 2.8}
          fill={gridLevelFill(col, row, seed, 97)}
          fillOpacity={(0.28 + (h - 0.86) * 0.8).toFixed(3)}
        />,
      );
    }
  }

  const clusterCol = Math.max(
    1,
    Math.min(cols - 3, Math.floor(gridHash(seed, 3, 5) * (cols - 2))),
  );
  const clusterRow = Math.max(
    1,
    Math.min(rows - 3, Math.floor(gridHash(seed, 7, 11) * (rows - 2))),
  );
  const clusterCols = gridHash(seed, 13, 17) > 0.5 ? 2 : 3;
  const clusterRows = gridHash(seed, 19, 23) > 0.5 ? 2 : 3;

  for (let row = clusterRow; row < Math.min(rows - 1, clusterRow + clusterRows); row += 1) {
    for (let col = clusterCol; col < Math.min(cols - 1, clusterCol + clusterCols); col += 1) {
      if (!active[row]?.[col]) continue;
      const h = gridHash(col + 4, row + 9, seed);
      fills.push(
        <rect
          key={`grid-cluster-${seed}-${col}-${row}`}
          x={x + col * cell + 1.4}
          y={y + row * cell + 1.4}
          width={cell - 2.8}
          height={cell - 2.8}
          fill={gridLevelFill(col + 4, row + 9, seed, 113)}
          fillOpacity={(0.36 + h * 0.24).toFixed(3)}
          stroke={palette.line}
          strokeOpacity="0.28"
          strokeWidth="0.65"
        />,
      );
      if (h > 0.8) {
        accents.push(
          <rect
            key={`grid-cluster-accent-${seed}-${col}-${row}`}
            x={x + col * cell + 1.4}
            y={y + row * cell + 1.4}
            width={cell - 2.8}
            height={cell - 2.8}
            fill="none"
            stroke={palette.line}
            strokeOpacity="0.36"
            strokeWidth="0.8"
          />,
        );
      }
    }
  }

  for (let index = 0; index < 6; index += 1) {
    const col = Math.floor(gridHash(seed + index, 29, 31) * cols);
    const row = Math.floor(gridHash(seed + index, 37, 41) * rows);
    if (!active[row]?.[col]) continue;
    const h = gridHash(col, row, seed + 43);
    if (h < 0.48) continue;
    const cellX = x + col * cell;
    const cellY = y + row * cell;
    if (h > 0.78) {
      accents.push(
        <rect
          key={`grid-accent-${seed}-${index}`}
          x={cellX + 1.4}
          y={cellY + 1.4}
          width={cell - 2.8}
          height={cell - 2.8}
          fill={gridLevelFill(col, row, seed, 127)}
          fillOpacity={(0.3 + (h - 0.78) * 0.45).toFixed(3)}
          stroke={palette.line}
          strokeOpacity="0.34"
          strokeWidth="0.8"
        />,
      );
    }
  }

  for (let col = 0; col <= cols; col += 1) {
    for (let row = 0; row < rows; row += 1) {
      const leftActive = col > 0 && Boolean(active[row]?.[col - 1]);
      const rightActive = col < cols && Boolean(active[row]?.[col]);
      if (!leftActive && !rightActive) continue;
      const boundary = leftActive !== rightActive;
      const h = gridHash(col, row, seed + 101);
      if (h > (boundary ? 0.7 : 0.88)) continue;
      const y1 = y + row * cell + (h > 0.88 ? cell * 0.2 : 0);
      const y2 = y + (row + 1) * cell - (h < 0.12 ? cell * 0.16 : 0);
      const fade = fadeAt(x + col * cell, (y1 + y2) / 2);
      const strength = baseLine * fade * (0.72 + h * 0.55) * (boundary ? 0.82 : 1);
      verticals.push(
        <line
          key={`grid-v-${seed}-${col}-${row}`}
          x1={x + col * cell}
          y1={y1}
          x2={x + col * cell}
          y2={y2}
          stroke={palette.line}
          strokeOpacity={Math.min(0.46, strength).toFixed(3)}
          strokeWidth={boundary ? 0.8 : 1}
        />,
      );
    }
  }

  for (let row = 0; row <= rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const topActive = row > 0 && Boolean(active[row - 1]?.[col]);
      const bottomActive = row < rows && Boolean(active[row]?.[col]);
      if (!topActive && !bottomActive) continue;
      const boundary = topActive !== bottomActive;
      const h = gridHash(col, row, seed + 131);
      if (h > (boundary ? 0.7 : 0.88)) continue;
      const x1 = x + col * cell + (h > 0.88 ? cell * 0.2 : 0);
      const x2 = x + (col + 1) * cell - (h < 0.12 ? cell * 0.16 : 0);
      const fade = fadeAt((x1 + x2) / 2, y + row * cell);
      const strength = baseLine * fade * (0.72 + h * 0.55) * (boundary ? 0.82 : 1);
      horizontals.push(
        <line
          key={`grid-h-${seed}-${col}-${row}`}
          x1={x1}
          y1={y + row * cell}
          x2={x2}
          y2={y + row * cell}
          stroke={palette.line}
          strokeOpacity={Math.min(0.46, strength).toFixed(3)}
          strokeWidth={boundary ? 0.8 : 1}
        />,
      );
    }
  }

  for (let index = 0; index < 14; index += 1) {
    const col = Math.round(gridHash(seed + index, 53, 59) * cols);
    const row = Math.round(gridHash(seed + index, 61, 67) * rows);
    const touchesActive =
      Boolean(active[row]?.[col]) ||
      Boolean(active[row - 1]?.[col]) ||
      Boolean(active[row]?.[col - 1]) ||
      Boolean(active[row - 1]?.[col - 1]);
    if (!touchesActive) continue;
    const h = gridHash(col, row, seed + 71);
    if (h < 0.62) continue;
    dots.push(
      <circle
        key={`grid-dot-${seed}-${index}`}
        cx={x + col * cell}
        cy={y + row * cell}
        r={0.7 + h * 0.75}
        fill={palette.line}
        fillOpacity="0.36"
      />,
    );
  }

  for (let index = 0; index < 3; index += 1) {
    const h = gridHash(seed + index, 73, 79);
    const row = Math.floor(h * rows);
    const direction = h > 0.5 ? 1 : -1;
    const col = direction > 0 ? cols - 1 : 0;
    if (!active[row]?.[col]) continue;
    const startX = direction > 0 ? x + width : x;
    const endX = startX + direction * (12 + h * 24);
    const yPos = y + row * cell + cell * 0.5;
    extensions.push(
      <line
        key={`grid-ext-${seed}-${index}`}
        x1={startX}
        y1={yPos}
        x2={endX}
        y2={yPos}
        stroke={palette.line}
        strokeOpacity="0.22"
        strokeWidth="0.7"
      />,
    );
  }

  return (
    <g opacity={opacity}>
      {fills}
      {accents}
      {verticals}
      {horizontals}
      {dots}
      {extensions}
      {cross ? (
        <g fill="none" strokeLinecap="round">
          <line
            x1={x - 14}
            y1={y - 14}
            x2={x + width + 14}
            y2={y + height + 14}
            stroke={palette.line}
            strokeOpacity="0.3"
            strokeWidth="1.05"
            strokeDasharray="3 6"
          />
          <line
            x1={x + width + 14}
            y1={y - 14}
            x2={x - 14}
            y2={y + height + 14}
            stroke={palette.line}
            strokeOpacity="0.2"
            strokeWidth="1.05"
            strokeDasharray="3 6"
          />
        </g>
      ) : null}
    </g>
  );
}

function NeuralNetworkScene() {
  return (
    <g>
      <SceneLabel x={20} y={42} tone="pearl">
        NEURAL NETWORK
      </SceneLabel>

      <g fill="none">
        {NN_LAYERS.slice(0, -1).map((layer, layerIndex) => {
          const next = NN_LAYERS[layerIndex + 1]!;
          const stroke = NN_EDGE_STROKES[layerIndex] ?? SHADES.pearlSoft;
          return layer.ys.map((y, fromIndex) =>
            next.ys.map((toY, toIndex) => {
              const weight =
                0.11 + ((fromIndex * 3 + toIndex * 2 + layerIndex) % 4) * 0.042;
              return (
                <line
                  key={`nn-edge-${layerIndex}-${fromIndex}-${toIndex}`}
                  x1={layer.x}
                  y1={y}
                  x2={next.x}
                  y2={toY}
                  stroke={stroke}
                  strokeOpacity={weight.toFixed(2)}
                  strokeWidth="0.78"
                />
              );
            }),
          );
        })}
      </g>

      <g fill="none" strokeLinecap="round">
        {NN_SPARKS.map((spark, index) => {
          const layer = NN_LAYERS[spark.layer]!;
          const next = NN_LAYERS[spark.layer + 1]!;
          const x1 = layer.x;
          const y1 = layer.ys[spark.from]!;
          const x2 = next.x;
          const y2 = next.ys[spark.to]!;
          const color = TONE_COLORS[spark.tone].bright;
          return (
            <line
              key={`nn-spark-${index}`}
              className="hm-flow"
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              pathLength={100}
              stroke={color}
              strokeWidth="1.75"
              strokeDasharray="5 95"
              style={{
                animationDuration: `${spark.duration}s`,
                animationDelay: `-${spark.delay}s`,
              }}
            />
          );
        })}
      </g>

      <g>
        {NN_LAYERS.map((layer, layerIndex) =>
          layer.ys.map((y, nodeIndex) => {
            const tone = TONE_COLORS[layer.tone];
            const pulse = (nodeIndex + layerIndex) % 3 === 0;
            return (
              <g key={`nn-node-${layerIndex}-${nodeIndex}`}>
                <circle
                  cx={layer.x}
                  cy={y}
                  r={layer.radius + 5.4}
                  fill={tone.glow}
                  opacity="0.12"
                />
                <circle
                  cx={layer.x}
                  cy={y}
                  r={layer.radius}
                  fill={tone.fill}
                  stroke={tone.node}
                  strokeWidth="1.35"
                />
                <circle
                  cx={layer.x}
                  cy={y}
                  r={layer.radius > 3.8 ? 1.65 : 1.3}
                  fill={tone.bright}
                  className={pulse ? "hm-breathe" : undefined}
                  style={
                    pulse
                      ? {
                          animationDuration: `${5.4 + ((nodeIndex * 7 + layerIndex * 5) % 4) * 0.7}s`,
                          animationDelay: `-${(nodeIndex * 0.8 + layerIndex * 1.1).toFixed(1)}s`,
                        }
                      : undefined
                  }
                />
              </g>
            );
          }),
        )}
      </g>
    </g>
  );
}

function AttentionScene() {
  const { x: originX, y: originY, size, pitch } = ATTENTION_ORIGIN;
  const upperCells: ReactNode[] = [];
  for (let row = 0; row < 7; row += 1) {
    for (let col = row + 1; col < 7; col += 1) {
      const x = originX + col * pitch;
      const y = originY + row * pitch;
      upperCells.push(
        <g key={`attention-mask-${row}-${col}`}>
          <rect
            x={x}
            y={y}
            width={size}
            height={size}
            rx="3.2"
            fill={ACTIVITY.level0}
            fillOpacity="0.38"
            stroke={ACTIVITY.line}
            strokeOpacity="0.55"
            strokeWidth="0.6"
          />
          <circle
            cx={x + size / 2}
            cy={y + size / 2}
            r="0.9"
            fill={ACTIVITY.muted}
            fillOpacity="0.18"
          />
        </g>,
      );
    }
  }

  return (
    <g>
      <SceneLabel x={330} y={52} tone="pearl">
        SELF-ATTENTION
      </SceneLabel>

      <g>
        {upperCells}
        {ATTENTION_VALUES.map((row, rowIndex) =>
          row.map((value, colIndex) => {
            const x = originX + colIndex * pitch;
            const y = originY + rowIndex * pitch;
            const color = ATTENTION_COLORS[rowIndex]![colIndex]!;
            return (
              <rect
                key={`attention-${rowIndex}-${colIndex}`}
                className="hm-cell"
                x={x}
                y={y}
                width={size}
                height={size}
                rx="3.2"
                fill={color}
                stroke={
                  rowIndex === colIndex
                    ? ACTIVITY.accent
                    : ACTIVITY.squareOutline
                }
                strokeOpacity={rowIndex === colIndex ? 0.36 : 1}
                strokeWidth="0.6"
                style={{
                  animationDelay: `-${(rowIndex * 0.53 + colIndex * 0.37 + (value % 0.3)).toFixed(2)}s`,
                  animationDuration: `${5.6 + ((rowIndex + colIndex * 2) % 4) * 0.75}s`,
                }}
              />
            );
          }),
        )}
      </g>

      <g filter="url(#hm-glow-pearl)">
        <text
          x="402"
          y="250"
          textAnchor="middle"
          className="hm-formula hm-breathe"
          fontStyle="italic"
          fontSize="19"
          fill={SHADES.pearl}
          fillOpacity="0.94"
          style={{ animationDuration: "8.8s", animationDelay: "-2.4s" }}
        >
          softmax(QKᵀ / √d) V
        </text>
      </g>
    </g>
  );
}

function PredictionScene() {
  const barX = 366;
  const trackWidth = 178;

  return (
    <g>
      <SceneLabel x={322} y={330} tone="silver">
        NEXT-TOKEN PREDICTION
      </SceneLabel>

      {PROMPT_TOKEN_LAYOUT.map((token) => (
        <g key={`token-${token.text}`}>
          <rect
            x={token.x}
            y="348"
            width={token.width}
            height="28"
            rx="7"
            fill={ACTIVITY.level0}
            fillOpacity="0.45"
            stroke={ACTIVITY.line}
            strokeOpacity="1"
            strokeWidth="0.8"
          />
          <text
            x={token.x + token.width / 2}
            y="366.5"
            textAnchor="middle"
            className="hm-mono"
            fontSize="11.5"
            fill={ACTIVITY.ink}
            fillOpacity="0.9"
          >
            {token.text}
          </text>
        </g>
      ))}

      <g className="hm-breathe" style={{ animationDuration: "4.8s", animationDelay: "-1.2s" }}>
        <rect
          x={TARGET_SLOT.x}
          y={TARGET_SLOT.y}
          width={TARGET_SLOT.width}
          height={TARGET_SLOT.height}
          rx="7"
          fill={ACTIVITY.accent}
          fillOpacity="0.07"
          stroke={ACTIVITY.accent}
          strokeOpacity="0.72"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <text
          x={TARGET_SLOT.x + TARGET_SLOT.width / 2}
          y="366.5"
          textAnchor="middle"
          className="hm-mono"
          fontSize="12.5"
          fill={SHADES.pearl}
        >
          ?
        </text>
      </g>

      {NEXT_TOKEN_CANDIDATES.map((candidate, index) => {
        const centerY = 408 + index * 20;
        const fillWidth = candidate.probability * trackWidth;
        const isTop = index === 0;
        return (
          <g key={`candidate-${candidate.token}`} opacity={candidate.opacity}>
            <text
              x="322"
              y={centerY + 3.6}
              className="hm-mono"
              fontSize="11.5"
              fill={candidate.text}
              fillOpacity="0.9"
            >
              {candidate.token}
            </text>
            <rect
              x={barX}
              y={centerY - 3}
              width={trackWidth}
              height="6"
              rx="3"
              fill={ACTIVITY.level0}
              fillOpacity="0.6"
            />
            <rect
              x={barX}
              y={centerY - 3}
              width={fillWidth}
              height="6"
              rx="3"
              fill={candidate.bar}
              className={isTop ? "hm-breathe" : undefined}
              filter={isTop ? "url(#hm-glow-pearl)" : undefined}
              style={
                isTop
                  ? { animationDuration: "5.2s", animationDelay: "-1.4s" }
                  : undefined
              }
            />
            <text
              x="558"
              y={centerY + 3.2}
              className="hm-mono"
              fontSize="10"
              fill={candidate.text}
              fillOpacity="0.68"
            >
              {candidate.probability.toFixed(2)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function LossScene() {
  return (
    <g>
      <SceneLabel x={18} y={334} tone="pearl">
        GRADIENT DESCENT
      </SceneLabel>

      <text
        x="18"
        y="358"
        className="hm-formula"
        fontStyle="italic"
        fontSize="16"
        fill={ACTIVITY.ink}
        fillOpacity="0.76"
      >
        θ ← θ - η∇L(θ)
      </text>

      <g transform={`rotate(-16 ${LOSS_CENTER.x} ${LOSS_CENTER.y})`}>
        <ellipse
          cx={LOSS_CENTER.x}
          cy={LOSS_CENTER.y}
          rx="116"
          ry="54"
          fill="url(#hm-loss-glow)"
        />
        {LOSS_CONTOURS.map((contour, index) => (
          <ellipse
            key={`contour-${index}`}
            className={index % 2 === 0 ? "hm-breathe" : undefined}
            cx={LOSS_CENTER.x}
            cy={LOSS_CENTER.y}
            rx={contour.rx}
            ry={contour.ry}
            fill="none"
            stroke={contour.color}
            strokeOpacity={contour.opacity}
            strokeWidth={contour.width}
            style={
              index % 2 === 0
                ? {
                    animationDuration: `${8.4 + index * 0.8}s`,
                    animationDelay: `-${(index * 1.1).toFixed(1)}s`,
                  }
                : undefined
            }
          />
        ))}
      </g>

      <g fill="none" strokeLinecap="round">
        <path
          d={DESCENT_PATH}
          stroke={ACTIVITY.level2}
          strokeOpacity="0.4"
          strokeWidth="4"
        />
        <path
          d={DESCENT_PATH}
          stroke={ACTIVITY.accent}
          strokeOpacity="0.85"
          strokeWidth="1.5"
        />
        <path
          className="hm-flow"
          d={DESCENT_PATH}
          pathLength={100}
          stroke={ACTIVITY.ink}
          strokeWidth="1.8"
          strokeDasharray="6 94"
          style={{ animationDuration: "3.9s", animationDelay: "-0.6s" }}
        />
      </g>

      {DESCENT_STEPS.map((step, index) => (
        <g key={`descent-step-${index}`}>
          <circle cx={step.x} cy={step.y} r="6" fill={ACTIVITY.accent} opacity="0.16" />
          <circle cx={step.x} cy={step.y} r={step.r} fill={ACTIVITY.ink} />
        </g>
      ))}

      <circle cx={LOSS_CENTER.x} cy={LOSS_CENTER.y} r="12" fill={ACTIVITY.accent} opacity="0.16" />
      <circle
        className="hm-ring-pulse"
        cx={LOSS_CENTER.x}
        cy={LOSS_CENTER.y}
        r="7"
        fill="none"
        stroke={ACTIVITY.accent}
        strokeWidth="1"
      />
      <circle
        cx={LOSS_CENTER.x}
        cy={LOSS_CENTER.y}
        r="3.8"
        fill={ACTIVITY.ink}
        filter="url(#hm-glow-dot)"
      />
    </g>
  );
}

function AgentScene() {
  const { x: cx, y: cy, radius } = AGENT_CENTER;

  return (
    <g>
      <SceneLabel x={744} y={298} tone="silver">
        AGENT LOOP
      </SceneLabel>

      <g transform={`translate(${cx} ${cy})`}>
        <circle r="30" fill="url(#hm-core-glow)" />
        <circle
          r={radius}
          fill="none"
          stroke={ACTIVITY.line}
          strokeOpacity="1"
          strokeWidth="1"
        />
        <g className="hm-spin" style={{ animationDuration: "11s" }}>
          <circle
            r={radius}
            fill="none"
            stroke="url(#hm-agent-ring)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="36 44"
            opacity="0.9"
          />
        </g>
        <g className="hm-spin hm-spin-reverse" style={{ animationDuration: "42s" }}>
          <circle
            r={radius + 14}
            fill="none"
            stroke={SHADES.pearlSoft}
            strokeOpacity="0.32"
            strokeWidth="0.9"
            strokeDasharray="2 8"
          />
        </g>
        <circle
          r="21"
          fill="none"
          stroke={SHADES.silverSoft}
          strokeOpacity="0.5"
          strokeWidth="1"
          strokeDasharray="2 5"
          className="hm-spin"
          style={{ animationDuration: "22s" }}
        />
        <circle
          className="hm-ring-pulse"
          r="12"
          fill="none"
          stroke={ACTIVITY.accent}
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <path
          d="M0 -11 L2.3 -2.3 L11 0 L2.3 2.3 L0 11 L-2.3 2.3 L-11 0 L-2.3 -2.3 Z"
          fill={ACTIVITY.accent}
          className="hm-breathe"
          filter="url(#hm-glow-pearl)"
          style={{ animationDuration: "5s", animationDelay: "-1.6s" }}
        />
      </g>

      {AGENT_NODES.map((node, index) => {
        const tone = TONE_COLORS[index % 2 === 0 ? "pearl" : "silver"];
        return (
          <g key={`agent-stage-${node.label}`}>
            <circle cx={node.x} cy={node.y} r="15" fill={tone.glow} opacity="0.09" />
            <circle
              cx={node.x}
              cy={node.y}
              r="8.5"
              fill={ACTIVITY.bg}
              stroke={tone.node}
              strokeWidth="1.2"
            />
            <circle cx={node.x} cy={node.y} r="2.4" fill={tone.bright} />
            <text
              x={node.x + node.dx}
              y={node.y + node.dy}
              textAnchor={node.anchor}
              className="hm-micro"
              fill={tone.bright}
              fillOpacity="0.68"
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function OrbScene() {
  return (
    <g transform={`translate(${ORB_CENTER.x} ${ORB_CENTER.y})`}>
      <g className="hm-float" style={{ animationDuration: "16s", animationDelay: "-5s" }}>
        <circle r="168" fill="url(#hm-orb-halo)" />
        <g className="hm-spin" style={{ animationDuration: "64s" }}>
          <circle
            r="78"
            fill="none"
            stroke={SHADES.pearlSoft}
            strokeOpacity="0.28"
            strokeWidth="0.85"
            strokeDasharray="2 8"
          />
          <circle cx="78" r="2.1" fill={SHADES.pearl} opacity="0.88" />
          <circle cx="-78" r="1.3" fill={SHADES.silverSoft} opacity="0.55" />
        </g>
        <g className="hm-spin hm-spin-reverse" style={{ animationDuration: "102s" }}>
          <circle
            r="104"
            fill="none"
            stroke={SHADES.silverSoft}
            strokeOpacity="0.2"
            strokeWidth="0.8"
            strokeDasharray="22 12 2 12"
          />
          <circle cx="104" r="1.5" fill={SHADES.silver} opacity="0.7" />
          <circle cx="-104" r="1.1" fill={SHADES.pearlSoft} opacity="0.55" />
        </g>
        <g transform="rotate(-24)">
          <ellipse
            rx="126"
            ry="44"
            fill="none"
            stroke={SHADES.pearlSoft}
            strokeOpacity="0.22"
            strokeWidth="0.85"
            strokeDasharray="1 6"
          />
        </g>
        <g transform="rotate(18)">
          <ellipse
            rx="146"
            ry="56"
            fill="none"
            stroke={SHADES.silverSoft}
            strokeOpacity="0.15"
            strokeWidth="0.8"
            strokeDasharray="28 18 2 18"
          />
        </g>
        <g className="hm-orb-pulse">
          <circle
            r="52"
            fill="url(#hm-orb-disc)"
            stroke={SHADES.pearl}
            strokeOpacity="0.55"
            strokeWidth="0.9"
          />
          <ellipse
            cx="-16"
            cy="-17"
            rx="17"
            ry="9.5"
            fill={ACTIVITY.ink}
            opacity="0.18"
            transform="rotate(-30 -16 -17)"
          />
          <circle cx="-27" cy="-27" r="2" fill={ACTIVITY.ink} opacity="0.45" />
          <circle cx="18" cy="20" r="1.4" fill={ACTIVITY.ink} opacity="0.2" />
        </g>
      </g>
    </g>
  );
}

function SignalFieldScene() {
  return (
    <g>
      <g transform="translate(250 228)">
        <text x="0" y="-14" className="hm-label" fill={SHADES.silver} fillOpacity="0.68">
          SIGNAL FIELD · ∇L
        </text>
        <g fill={SHADES.silverSoft} fillOpacity="0.52">
          {[36, 108, 180, 252].map((x) => (
            <circle key={`field-point-${x}`} cx={x} cy="54" r="1.5" />
          ))}
        </g>
        <path
          d="M-12 76 C 18 76 26 23 60 23 S 99 91 135 91 S 175 21 211 21 S 250 73 302 50"
          fill="none"
          stroke="url(#hm-wave-pearl)"
          strokeOpacity="0.72"
          strokeWidth="1.25"
        />
        <path
          className="hm-wave"
          d="M-12 76 C 18 76 26 23 60 23 S 99 91 135 91 S 175 21 211 21 S 250 73 302 50"
          fill="none"
          pathLength="100"
          stroke={SHADES.pearl}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="4 96"
          style={{ animationDuration: "7.2s", animationDelay: "-2.4s" }}
        />
        <path
          d="M-10 94 C 26 94 42 57 76 57 S 120 104 157 104 S 202 61 238 61 S 270 82 302 82"
          fill="none"
          stroke={SHADES.silverSoft}
          strokeOpacity="0.4"
          strokeWidth="0.9"
          strokeDasharray="2 5"
        />
        <text x="294" y="26" className="hm-micro" fill={SHADES.pearlSoft} fillOpacity="0.68">
          f(x)
        </text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path
          d="M-90 286 C -22 248 36 342 102 304 S 214 254 286 292 S 408 336 510 286"
          stroke="url(#hm-wave-silver)"
          strokeOpacity="0.45"
          strokeWidth="1.1"
        />
        <path
          className="hm-wave"
          d="M-90 286 C -22 248 36 342 102 304 S 214 254 286 292 S 408 336 510 286"
          pathLength="100"
          stroke={SHADES.silver}
          strokeWidth="1.85"
          strokeDasharray="3.5 96.5"
          style={{ animationDuration: "9.5s", animationDelay: "-5.1s" }}
        />
      </g>
      <g className="hm-breathe" style={{ animationDuration: "7.4s", animationDelay: "-1.8s" }}>
        <circle cx="102" cy="304" r="4.8" fill={SHADES.silver} fillOpacity="0.2" />
        <circle cx="102" cy="304" r="1.9" fill={SHADES.silver} />
        <circle cx="286" cy="292" r="4.8" fill={SHADES.pearl} fillOpacity="0.16" />
        <circle cx="286" cy="292" r="1.9" fill={SHADES.pearl} />
      </g>
      <text x="8" y="268" className="hm-micro" fill={SHADES.silverSoft} fillOpacity="0.65">
        VECTOR FLOW
      </text>
    </g>
  );
}

export function HeroMotionGraphic() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const edgeGlowRefs = useRef<Array<SVGLineElement | null>>([]);
  const edgeRefs = useRef<Array<SVGLineElement | null>>([]);
  const innerEdgeRefs = useRef<Array<SVGLineElement | null>>([]);
  const faceRefs = useRef<Array<SVGPolygonElement | null>>([]);
  const vertexRefs = useRef<Array<SVGCircleElement | null>>([]);
  const haloRefs = useRef<Array<SVGCircleElement | null>>([]);
  const pulseRefs = useRef<Array<SVGCircleElement | null>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = rootRef.current;
    if (!canvas || !host) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedMotion.matches;
    let active = true;
    let visible = true;
    let running = false;
    let raf = 0;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles: Particle[] = [];

    const seedParticles = () => {
      const random = createRandom(0x4d4f4e41);
      const count = Math.max(18, Math.min(76, Math.round((width * height) / 9800)));
      particles = Array.from({ length: count }, () => {
        const color =
          PARTICLE_COLORS[Math.floor(random() * PARTICLE_COLORS.length)]!;
        return {
          x: random() * width,
          y: random() * height,
          vx: (random() - 0.5) * 9,
          vy: (random() - 0.5) * 5.5,
          radius: 0.75 + random() * 1.15,
          color,
          phase: random() * Math.PI * 2,
        };
      });
    };

    const draw = (time: number) => {
      if (!context || width === 0 || height === 0) return;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const featherX = Math.max(24, Math.min(width * 0.2, 170));
      const featherY = Math.max(20, Math.min(height * 0.24, 130));
      const fades = particles.map((particle) => {
        const fx = Math.max(0, Math.min(1, particle.x / featherX, (width - particle.x) / featherX));
        const fy = Math.max(0, Math.min(1, particle.y / featherY, (height - particle.y) / featherY));
        return fx * fy;
      });

      const linkDistance = Math.max(66, Math.min(104, width * 0.13));
      context.lineWidth = 0.55;
      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i]!;
        const fadeA = fades[i]!;
        if (fadeA <= 0.01) continue;
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j]!;
          const fadeB = fades[j]!;
          if (fadeB <= 0.01) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distanceSquared = dx * dx + dy * dy;
          if (distanceSquared < linkDistance * linkDistance) {
            const alpha =
              (1 - Math.sqrt(distanceSquared) / linkDistance) * 0.13 * Math.min(fadeA, fadeB);
            if (alpha < 0.002) continue;
            context.strokeStyle = `rgba(${a.color},${alpha.toFixed(3)})`;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index]!;
        const fade = fades[index]!;
        if (fade <= 0.01) continue;
        const pulse =
          (reduced ? 0.58 : 0.48 + 0.2 * Math.sin(time * 1.15 + particle.phase)) * fade;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${particle.color},${pulse.toFixed(3)})`;
        context.shadowColor = `rgba(${particle.color},${(0.55 * fade).toFixed(3)})`;
        context.shadowBlur = 5;
        context.fill();
        context.shadowBlur = 0;
      }
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const step = (now: number) => {
      if (!active || !running) return;
      if (!lastFrame) lastFrame = now;
      const delta = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      if (!reduced) {
        for (const particle of particles) {
          particle.x += particle.vx * delta;
          particle.y += particle.vy * delta;
          if (particle.x < -12) particle.x = width + 12;
          if (particle.x > width + 12) particle.x = -12;
          if (particle.y < -12) particle.y = height + 12;
          if (particle.y > height + 12) particle.y = -12;
        }
      }

      draw(now / 1000);
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (!active || running || reduced || !visible || document.hidden) return;
      running = true;
      lastFrame = 0;
      raf = requestAnimationFrame(step);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      seedParticles();
      draw(performance.now() / 1000);
    };

    const observer = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    observer.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(host);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onReducedMotion = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      if (reduced) {
        stop();
        draw(0);
      } else {
        start();
      }
    };
    reducedMotion.addEventListener("change", onReducedMotion);

    resize();
    start();

    return () => {
      active = false;
      stop();
      observer.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onReducedMotion);
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedMotion.matches;
    let active = true;
    let visible = true;
    let running = false;
    let raf = 0;
    let lastFrame = 0;
    let elapsed = 0;

    const setLine = (
      element: SVGLineElement | null | undefined,
      a: Vec2,
      b: Vec2,
    ) => {
      if (!element) return;
      element.setAttribute("x1", a.x.toFixed(2));
      element.setAttribute("y1", a.y.toFixed(2));
      element.setAttribute("x2", b.x.toFixed(2));
      element.setAttribute("y2", b.y.toFixed(2));
    };

    const setCircle = (element: SVGCircleElement | null | undefined, point: Vec2) => {
      if (!element) return;
      element.setAttribute("cx", point.x.toFixed(2));
      element.setAttribute("cy", point.y.toFixed(2));
    };

    const paint = (time: number) => {
      const geometry = tetrahedronGeometry(time);
      geometry.edges.forEach((edge, index) => {
        setLine(edgeRefs.current[index], edge.a, edge.b);
        setLine(edgeGlowRefs.current[index], edge.a, edge.b);
      });
      geometry.innerEdges.forEach((edge, index) => {
        setLine(innerEdgeRefs.current[index], edge.a, edge.b);
      });
      geometry.faces.forEach((points, index) => {
        faceRefs.current[index]?.setAttribute("points", points);
      });
      geometry.vertices.forEach((vertex, index) => {
        setCircle(vertexRefs.current[index], vertex);
        setCircle(haloRefs.current[index], vertex);
      });
      geometry.pulses.forEach((pulse, index) => {
        setCircle(pulseRefs.current[index], pulse);
      });
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      lastFrame = 0;
    };

    const frame = (now: number) => {
      if (!active || !running) return;
      if (!visible || document.hidden) {
        lastFrame = 0;
        raf = requestAnimationFrame(frame);
        return;
      }
      if (lastFrame) elapsed += Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      paint(elapsed);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!active || running || reduced || !visible || document.hidden) return;
      running = true;
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    };

    paint(0);
    if (reduced) return;

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.01 },
    );
    if (rootRef.current) intersectionObserver.observe(rootRef.current);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onReducedMotion = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      if (reduced) {
        stop();
        elapsed = 0;
        paint(0);
      } else {
        start();
      }
    };
    reducedMotion.addEventListener("change", onReducedMotion);

    start();

    return () => {
      active = false;
      stop();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onReducedMotion);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="Animated machine learning illustration in ink, slate, and periwinkle shades drawn from a GitHub activity palette, with a glowing neural network, coordinate grids, flowing signal and vector-field waves, a causal self-attention matrix, next-token prediction bars, a rotating wireframe tetrahedron in latent space, an agent loop, gradient descent loss contours, a luminous orb, and drifting particles."
      className="hm-motion relative isolate aspect-[16/10] w-full md:aspect-[16/9] xl:static xl:aspect-auto xl:h-full xl:min-h-[460px]"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-90"
        style={{
          maskImage:
            "radial-gradient(88% 112% at 69% 50%, black 36%, rgba(0, 0, 0, 0.45) 68%, transparent 94%)",
          WebkitMaskImage:
            "radial-gradient(88% 112% at 69% 50%, black 36%, rgba(0, 0, 0, 0.45) 68%, transparent 94%)",
        }}
      />
      <div className="pointer-events-none relative z-10 h-full w-full">
        <svg
          viewBox="0 0 900 500"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <radialGradient
              id="hm-ambient-haze"
              gradientUnits="userSpaceOnUse"
              cx="520"
              cy="250"
              r="430"
            >
              <stop offset="0" stopColor={ACTIVITY.accent} stopOpacity="0.05" />
              <stop offset="0.55" stopColor={ACTIVITY.accent} stopOpacity="0.016" />
              <stop offset="1" stopColor={ACTIVITY.accent} stopOpacity="0" />
            </radialGradient>
            <radialGradient
              id="hm-ambient-pearl"
              gradientUnits="userSpaceOnUse"
              cx="714"
              cy="126"
              r="300"
            >
              <stop offset="0" stopColor={ACTIVITY.level4} stopOpacity="0.11" />
              <stop offset="0.46" stopColor={ACTIVITY.level4} stopOpacity="0.04" />
              <stop offset="1" stopColor={ACTIVITY.level4} stopOpacity="0" />
            </radialGradient>
            <radialGradient
              id="hm-ambient-silver"
              gradientUnits="userSpaceOnUse"
              cx="78"
              cy="152"
              r="255"
            >
              <stop offset="0" stopColor={ACTIVITY.accent} stopOpacity="0.09" />
              <stop offset="0.5" stopColor={ACTIVITY.accent} stopOpacity="0.03" />
              <stop offset="1" stopColor={ACTIVITY.accent} stopOpacity="0" />
            </radialGradient>
            <radialGradient
              id="hm-ambient-attention"
              gradientUnits="userSpaceOnUse"
              cx="402"
              cy="156"
              r="172"
            >
              <stop offset="0" stopColor={ACTIVITY.level2} stopOpacity="0.2" />
              <stop offset="0.58" stopColor={ACTIVITY.level2} stopOpacity="0.065" />
              <stop offset="1" stopColor={ACTIVITY.level2} stopOpacity="0" />
            </radialGradient>
            <radialGradient
              id="hm-ambient-prediction"
              gradientUnits="userSpaceOnUse"
              cx="456"
              cy="408"
              r="190"
            >
              <stop offset="0" stopColor={ACTIVITY.accent} stopOpacity="0.065" />
              <stop offset="0.6" stopColor={ACTIVITY.accent} stopOpacity="0.02" />
              <stop offset="1" stopColor={ACTIVITY.accent} stopOpacity="0" />
            </radialGradient>
            <radialGradient
              id="hm-ambient-agent"
              gradientUnits="userSpaceOnUse"
              cx="784"
              cy="378"
              r="170"
            >
              <stop offset="0" stopColor={ACTIVITY.level3} stopOpacity="0.11" />
              <stop offset="0.5" stopColor={ACTIVITY.level3} stopOpacity="0.036" />
              <stop offset="1" stopColor={ACTIVITY.level3} stopOpacity="0" />
            </radialGradient>

            <radialGradient
              id="hm-orb-halo"
              gradientUnits="userSpaceOnUse"
              cx="0"
              cy="0"
              r="168"
            >
              <stop offset="0" stopColor={ACTIVITY.accent} stopOpacity="0.28" />
              <stop offset="0.28" stopColor={ACTIVITY.level3} stopOpacity="0.12" />
              <stop offset="0.58" stopColor={ACTIVITY.level2} stopOpacity="0.04" />
              <stop offset="1" stopColor={ACTIVITY.level2} stopOpacity="0" />
            </radialGradient>
            <radialGradient
              id="hm-orb-disc"
              gradientUnits="userSpaceOnUse"
              cx="-16"
              cy="-18"
              r="82"
            >
              <stop offset="0" stopColor={ACTIVITY.ink} />
              <stop offset="0.22" stopColor={ACTIVITY.level4} />
              <stop offset="0.46" stopColor={ACTIVITY.level3} />
              <stop offset="0.68" stopColor={ACTIVITY.level2} />
              <stop offset="0.86" stopColor={ACTIVITY.level1} />
              <stop offset="1" stopColor={ACTIVITY.level0} />
            </radialGradient>

            <radialGradient id="hm-core-glow">
              <stop offset="0" stopColor={ACTIVITY.accent} stopOpacity="0.22" />
              <stop offset="0.5" stopColor={ACTIVITY.level2} stopOpacity="0.07" />
              <stop offset="1" stopColor={ACTIVITY.level2} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hm-loss-glow">
              <stop offset="0" stopColor={ACTIVITY.accent} stopOpacity="0.1" />
              <stop offset="0.55" stopColor={ACTIVITY.level2} stopOpacity="0.035" />
              <stop offset="1" stopColor={ACTIVITY.level2} stopOpacity="0" />
            </radialGradient>

            <linearGradient
              id="hm-edge-pearl"
              gradientUnits="userSpaceOnUse"
              x1="622"
              y1="22"
              x2="824"
              y2="246"
            >
              <stop offset="0" stopColor={ACTIVITY.level2} />
              <stop offset="0.5" stopColor={ACTIVITY.ink} />
              <stop offset="1" stopColor={ACTIVITY.level3} />
            </linearGradient>
            <linearGradient
              id="hm-edge-silver"
              gradientUnits="userSpaceOnUse"
              x1="622"
              y1="22"
              x2="824"
              y2="246"
            >
              <stop offset="0" stopColor={ACTIVITY.level3} />
              <stop offset="0.5" stopColor={ACTIVITY.level4} />
              <stop offset="1" stopColor={ACTIVITY.accent} />
            </linearGradient>
            <linearGradient
              id="hm-agent-ring"
              gradientUnits="userSpaceOnUse"
              x1="733"
              y1="327"
              x2="835"
              y2="429"
            >
              <stop offset="0" stopColor={ACTIVITY.level3} />
              <stop offset="0.5" stopColor={ACTIVITY.level4} />
              <stop offset="1" stopColor={ACTIVITY.accent} />
            </linearGradient>
            <linearGradient id="hm-bar-pearl" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={ACTIVITY.level2} />
              <stop offset="1" stopColor={ACTIVITY.level4} />
            </linearGradient>
            <linearGradient id="hm-bar-silver" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={ACTIVITY.level1} />
              <stop offset="1" stopColor={ACTIVITY.accent} />
            </linearGradient>
            <linearGradient
              id="hm-orbit-pearl"
              gradientUnits="userSpaceOnUse"
              x1="-260"
              y1="0"
              x2="1240"
              y2="0"
            >
              <stop offset="0" stopColor={SHADES.pearl} stopOpacity="0" />
              <stop offset="0.07" stopColor={SHADES.pearl} stopOpacity="0.075" />
              <stop offset="0.2" stopColor={SHADES.pearl} stopOpacity="0.14" />
              <stop offset="0.46" stopColor={SHADES.pearl} stopOpacity="0.28" />
              <stop offset="0.72" stopColor={SHADES.pearl} stopOpacity="0.16" />
              <stop offset="0.9" stopColor={SHADES.pearl} stopOpacity="0.05" />
              <stop offset="1" stopColor={SHADES.pearl} stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="hm-orbit-silver"
              gradientUnits="userSpaceOnUse"
              x1="60"
              y1="0"
              x2="1240"
              y2="0"
            >
              <stop offset="0" stopColor={SHADES.silver} stopOpacity="0" />
              <stop offset="0.32" stopColor={SHADES.silver} stopOpacity="0.06" />
              <stop offset="0.62" stopColor={SHADES.silver} stopOpacity="0.17" />
              <stop offset="0.86" stopColor={SHADES.silver} stopOpacity="0.07" />
              <stop offset="1" stopColor={SHADES.silver} stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="hm-wave-pearl"
              gradientUnits="userSpaceOnUse"
              x1="238"
              y1="0"
              x2="570"
              y2="0"
            >
              <stop offset="0" stopColor={ACTIVITY.level2} stopOpacity="0" />
              <stop offset="0.18" stopColor={ACTIVITY.level3} stopOpacity="0.72" />
              <stop offset="0.66" stopColor={ACTIVITY.ink} stopOpacity="0.92" />
              <stop offset="1" stopColor={ACTIVITY.accent} stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="hm-wave-silver"
              gradientUnits="userSpaceOnUse"
              x1="-90"
              y1="0"
              x2="520"
              y2="0"
            >
              <stop offset="0" stopColor={ACTIVITY.level1} stopOpacity="0" />
              <stop offset="0.2" stopColor={ACTIVITY.accent} stopOpacity="0.65" />
              <stop offset="0.74" stopColor={ACTIVITY.level4} stopOpacity="0.75" />
              <stop offset="1" stopColor={ACTIVITY.level3} stopOpacity="0" />
            </linearGradient>

            <filter id="hm-glow-pearl" x="-25%" y="-60%" width="150%" height="220%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="hm-glow-tetra" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.3" />
            </filter>
            <filter id="hm-glow-dot" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle cx="520" cy="250" r="430" fill="url(#hm-ambient-haze)" />
          <circle cx="714" cy="126" r="300" fill="url(#hm-ambient-pearl)" />
          <circle cx="78" cy="152" r="255" fill="url(#hm-ambient-silver)" />
          <circle cx="402" cy="156" r="172" fill="url(#hm-ambient-attention)" />
          <circle cx="456" cy="408" r="190" fill="url(#hm-ambient-prediction)" />
          <circle cx="784" cy="378" r="170" fill="url(#hm-ambient-agent)" />

          <g>
            <GridPatch
              x={-148}
              y={22}
              cols={13}
              rows={8}
              cell={32}
              tone="silver"
              seed={11}
              opacity={0.85}
            />
            <GridPatch
              x={280}
              y={22}
              cols={8}
              rows={8}
              cell={32}
              tone="pearl"
              seed={23}
              opacity={0.8}
            />
            <GridPatch
              x={268}
              y={284}
              cols={10}
              rows={6}
              cell={34}
              tone="silver"
              seed={37}
              opacity={0.8}
            />
            <g className="hm-reach">
              <GridPatch
                x={-24}
                y={292}
                cols={10}
                rows={7}
                cell={30}
                tone="pearl"
                seed={41}
                opacity={0.85}
                cross
              />
            </g>
            <GridPatch
              x={569}
              y={-23}
              cols={9}
              rows={9}
              cell={34}
              tone="silver"
              seed={53}
              opacity={0.65}
            />
            <GridPatch
              x={676}
              y={268}
              cols={8}
              rows={7}
              cell={32}
              tone="pearl"
              seed={67}
              opacity={0.78}
            />
            <GridPatch
              x={756}
              y={72}
              cols={6}
              rows={6}
              cell={36}
              tone="silver"
              seed={79}
              opacity={0.6}
            />
          </g>

          <g fill="none">
            <ellipse
              cx="610"
              cy="252"
              rx="760"
              ry="310"
              transform="rotate(-12 610 252)"
              stroke="url(#hm-orbit-pearl)"
              strokeOpacity="0.8"
              strokeWidth="0.95"
            />
            <ellipse
              className="hm-orbit-dash"
              cx="610"
              cy="252"
              rx="760"
              ry="310"
              transform="rotate(-12 610 252)"
              pathLength={100}
              stroke="url(#hm-orbit-pearl)"
              strokeOpacity="0.95"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeDasharray="0.08 2.42"
            />
            <ellipse
              cx="640"
              cy="262"
              rx="556"
              ry="236"
              transform="rotate(16 640 262)"
              stroke="url(#hm-orbit-silver)"
              strokeOpacity="0.7"
              strokeWidth="0.9"
            />
            <ellipse
              className="hm-orbit-dash"
              cx="640"
              cy="262"
              rx="556"
              ry="236"
              transform="rotate(16 640 262)"
              pathLength={100}
              stroke="url(#hm-orbit-silver)"
              strokeOpacity="0.9"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray="0.1 2.4"
              style={{ animationDuration: "36s", animationDirection: "reverse" }}
            />
          </g>

          <g fill="none" strokeLinecap="round">
            <path
              className="hm-dash"
              d="M260 184 C 288 172 306 144 328 126"
              stroke={SHADES.pearlSoft}
              strokeOpacity="0.38"
              strokeWidth="1"
              strokeDasharray="1 5"
            />
            <path
              className="hm-dash"
              d="M486 178 C 536 136 586 112 650 128"
              stroke={SHADES.silverSoft}
              strokeOpacity="0.3"
              strokeWidth="1"
              strokeDasharray="1 6"
              style={{ animationDuration: "20s", animationDirection: "reverse" }}
            />
            <path
              className="hm-dash"
              d="M584 450 C 620 452 648 438 666 414 C 680 398 700 390 724 388"
              stroke={SHADES.pearlSoft}
              strokeOpacity="0.34"
              strokeWidth="1"
              strokeDasharray="1 5"
              style={{ animationDuration: "18s" }}
            />
          </g>

          <g className="hm-float" style={{ animationDuration: "22s", animationDelay: "-11s" }}>
            <SignalFieldScene />
          </g>

          <g className="hm-float" style={{ animationDuration: "15s", animationDelay: "-3s" }}>
            <g className="hm-reach">
              <LossScene />
            </g>
          </g>
          <g className="hm-float" style={{ animationDuration: "17s", animationDelay: "-7s" }}>
            <PredictionScene />
          </g>
          <g className="hm-float" style={{ animationDuration: "16s", animationDelay: "-5s" }}>
            <AttentionScene />
          </g>
          <g className="hm-float" style={{ animationDuration: "14s", animationDelay: "-2s" }}>
            <NeuralNetworkScene />
          </g>

          <g className="hm-float" style={{ animationDuration: "19s", animationDelay: "-6s" }}>
            <g transform={`translate(${TETRA_CX} ${TETRA_CY})`}>
              <circle r="72" fill="url(#hm-core-glow)" />
              <g className="hm-spin" style={{ animationDuration: "36s" }}>
                <ellipse
                  rx="94"
                  ry="36"
                  fill="none"
                  stroke={SHADES.pearlSoft}
                  strokeOpacity="0.26"
                  strokeWidth="0.9"
                  strokeDasharray="2 6"
                />
              </g>
              <g className="hm-spin hm-spin-reverse" style={{ animationDuration: "52s" }}>
                <ellipse
                  rx="124"
                  ry="48"
                  fill="none"
                  stroke={SHADES.silverSoft}
                  strokeOpacity="0.2"
                  strokeWidth="0.9"
                  strokeDasharray="20 14 2 14"
                />
              </g>
              <circle
                r="28"
                fill="none"
                stroke={SHADES.silver}
                strokeOpacity="0.26"
                strokeWidth="0.9"
                strokeDasharray="2 5"
                className="hm-spin"
                style={{ animationDuration: "28s" }}
              />
              <circle
                r="10"
                fill="none"
                stroke={SHADES.silverSoft}
                strokeOpacity="0.4"
                strokeWidth="0.9"
                className="hm-ring-pulse"
              />
            </g>

            {TETRA_FACES.map((_, index) => (
              <polygon
                key={`face-${index}`}
                ref={(node) => {
                  faceRefs.current[index] = node;
                }}
                points={INITIAL_TETRA.faces[index] ?? ""}
                fill={index % 2 === 0 ? ACTIVITY.level2 : ACTIVITY.level1}
                fillOpacity={index === 1 ? 0.09 : 0.055}
              />
            ))}

            <g filter="url(#hm-glow-tetra)" opacity="0.58">
              {INITIAL_TETRA.edges.map((edge, index) => (
                <line
                  key={`glow-${index}`}
                  ref={(node) => {
                    edgeGlowRefs.current[index] = node;
                  }}
                  x1={edge.a.x}
                  y1={edge.a.y}
                  x2={edge.b.x}
                  y2={edge.b.y}
                  stroke={index % 2 === 0 ? "url(#hm-edge-pearl)" : "url(#hm-edge-silver)"}
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              ))}
              {INITIAL_TETRA.innerEdges.map((edge, index) => (
                <line
                  key={`inner-glow-${index}`}
                  x1={edge.a.x}
                  y1={edge.a.y}
                  x2={edge.b.x}
                  y2={edge.b.y}
                  stroke={index % 2 === 0 ? "url(#hm-edge-silver)" : "url(#hm-edge-pearl)"}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  opacity="0.45"
                />
              ))}
            </g>

            <g>
              {INITIAL_TETRA.edges.map((edge, index) => (
                <line
                  key={`edge-${index}`}
                  ref={(node) => {
                    edgeRefs.current[index] = node;
                  }}
                  x1={edge.a.x}
                  y1={edge.a.y}
                  x2={edge.b.x}
                  y2={edge.b.y}
                  stroke={index % 2 === 0 ? "url(#hm-edge-pearl)" : "url(#hm-edge-silver)"}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              ))}
              {INITIAL_TETRA.innerEdges.map((edge, index) => (
                <line
                  key={`inner-edge-${index}`}
                  ref={(node) => {
                    innerEdgeRefs.current[index] = node;
                  }}
                  x1={edge.a.x}
                  y1={edge.a.y}
                  x2={edge.b.x}
                  y2={edge.b.y}
                  stroke={index % 2 === 0 ? "url(#hm-edge-silver)" : "url(#hm-edge-pearl)"}
                  strokeWidth="0.85"
                  strokeOpacity="0.48"
                  strokeLinecap="round"
                  strokeDasharray="3 4"
                />
              ))}
            </g>

            <g>
              {INITIAL_TETRA.vertices.map((vertex, index) => (
                <g key={`vertex-${index}`}>
                  <circle
                    ref={(node) => {
                      haloRefs.current[index] = node;
                    }}
                    cx={vertex.x}
                    cy={vertex.y}
                    r="8"
                    fill={index % 2 === 0 ? ACTIVITY.accent : ACTIVITY.level3}
                    opacity="0.16"
                  />
                  <circle
                    ref={(node) => {
                      vertexRefs.current[index] = node;
                    }}
                    cx={vertex.x}
                    cy={vertex.y}
                    r="3"
                    fill={index % 2 === 0 ? ACTIVITY.ink : ACTIVITY.level4}
                  />
                </g>
              ))}
            </g>

            <g>
              {INITIAL_TETRA.pulses.map((pulse, index) => (
                <circle
                  key={`pulse-${index}`}
                  ref={(node) => {
                    pulseRefs.current[index] = node;
                  }}
                  cx={pulse.x}
                  cy={pulse.y}
                  r="2.2"
                  fill={ACTIVITY.ink}
                  filter="url(#hm-glow-dot)"
                />
              ))}
            </g>
          </g>

          <OrbScene />

          <g className="hm-float" style={{ animationDuration: "18s", animationDelay: "-9s" }}>
            <AgentScene />
          </g>

          <SceneLabel x={646} y={252} tone="pearl">
            LATENT SPACE
          </SceneLabel>

          {SPARKLES.map((sparkle, index) => (
            <circle
              key={`sparkle-${index}`}
              cx={sparkle.x}
              cy={sparkle.y}
              r={sparkle.r}
              fill={TONE_COLORS[sparkle.tone].bright}
              opacity="0.42"
              className="hm-twinkle"
              style={{
                animationDelay: `-${sparkle.delay}s`,
                animationDuration: `${3.8 + (index % 5) * 0.45}s`,
              }}
            />
          ))}

          {PLUS_MARKS.map((mark, index) => (
            <path
              key={`plus-${index}`}
              d={`M${mark.x - 3.5} ${mark.y} H${mark.x + 3.5} M${mark.x} ${mark.y - 3.5} V${mark.y + 3.5}`}
              fill="none"
              stroke={SHADES.pearlSoft}
              strokeOpacity="0.34"
              strokeWidth="0.9"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
