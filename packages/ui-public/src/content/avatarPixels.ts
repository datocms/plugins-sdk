/**
 * The pixel drawings of the avatars without an image: the dither under the
 * initials of a thing, and the face and its mosaic for a person. The drawing
 * is a 10×10 grid of whole-pixel cells at the center of the square. The
 * same seed always gives the same drawing.
 */

/** A cell of the grid. `span` is its side in cells. */
export type GridCell = {
  col: number;
  row: number;
  span: number;
  opacity: number;
};

/** A square in pixels, from the top-left corner of the avatar */
export type PixelSquare = {
  x: number;
  y: number;
  side: number;
  opacity: number;
};

// FNV-1a on the UTF-16 code units
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

// mulberry32: a small generator that gives the same numbers for the same seed
export function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(random: () => number, list: readonly T[]): T {
  return list[Math.floor(random() * list.length)];
}

/**
 * The side of a cell and the margin around the grid, in pixels. A cell has a
 * whole number of pixels, thus the edges are sharp at any size.
 */
export function pixelGrid(size: number, maxCell = Number.POSITIVE_INFINITY) {
  const cell = Math.min(Math.floor(size / 10), maxCell);
  return { cell, offset: Math.floor((size - cell * 10) / 2) };
}

/**
 * The largest cell of a face. In a larger square the face keeps this size
 * at the center: a face of large blocks is too loud for a placeholder.
 */
export const FACE_MAX_CELL = 4;

/**
 * The smallest square with a dither. Below it, the cells are too small to
 * read as a pattern and they only make the initials harder to read.
 */
export const DITHER_MIN_SIZE = 24;

/**
 * The smallest square with a mosaic under the face. Below it, a tile is as
 * small as a part of the face, and a column of faces in a table is noise.
 */
export const MOSAIC_MIN_SIZE = 30;

export function toPixelSquares(
  cells: readonly GridCell[],
  size: number,
  maxCell?: number,
): PixelSquare[] {
  const { cell, offset } = pixelGrid(size, maxCell);
  return cells.map(({ col, row, span, opacity }) => ({
    // A cell at half a column goes to the whole pixel that is nearer to the
    // edge of its side, thus the two halves of a face stay mirrors
    x: offset + (col < 5 ? Math.floor(col * cell) : Math.ceil(col * cell)),
    y: offset + row * cell,
    side: span * cell,
    opacity,
  }));
}

// The number of rings of cells that fill the margin of the grid
function marginRings(size: number, span: number, maxCell?: number) {
  const { cell, offset } = pixelGrid(size, maxCell);
  return cell > 0 ? Math.ceil(offset / (cell * span)) : 0;
}

// The threshold matrices of the ordered dither. A cell has ink when the shape
// is above the threshold of its position.
const MATRICES = {
  // The Bayer matrix: the classic dither
  bayer: [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ],
  // Dots that grow from their center, as the halftone of a newspaper
  cluster: [
    [12, 5, 6, 13],
    [4, 0, 1, 7],
    [11, 3, 2, 8],
    [15, 10, 9, 14],
  ],
  // Horizontal lines
  lines: [
    [0, 2, 1, 3],
    [8, 10, 9, 11],
    [4, 6, 5, 7],
    [12, 14, 13, 15],
  ],
};

const DITHER_OPACITY = 0.14;

const mod4 = (n: number) => ((n % 4) + 4) % 4;

/**
 * The ordered dither of a shape, under the initials of a thing. The shape
 * gives a value from 0 to 1 for each cell. The cells of the margin follow
 * the same shape.
 */
export function ditherCells(seed: string, size: number): GridCell[] {
  if (size < DITHER_MIN_SIZE) {
    return [];
  }
  const random = rng(hash(`${seed}dither`));
  const matrix =
    MATRICES[
      pick(random, ['bayer', 'bayer', 'bayer', 'cluster', 'lines'] as const)
    ];
  const kind = pick(random, [
    'linear',
    'linear',
    'radial',
    'ring',
    'band',
    'diamond',
    'wave',
    'twin',
    'sweep',
    'corners',
  ] as const);
  const angle = random() * Math.PI * 2;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const cx = random() * 9;
  const cy = random() * 9;
  const cx2 = random() * 9;
  const cy2 = random() * 9;
  const offset = 0.35 + random() * 0.3;
  const radius = 3 + random() * 3;
  const phase = random() * 6;
  const along = (x: number, y: number) => (x - 4.5) * dx + (y - 4.5) * dy;

  const shapes: Record<typeof kind, (x: number, y: number) => number> = {
    linear: (x, y) => along(x, y) / 9 + offset,
    radial: (x, y) => 1.1 - Math.hypot(x - cx, y - cy) / 8,
    ring: (x, y) => 1 - Math.abs(Math.hypot(x - cx, y - cy) - radius) / 2.5,
    band: (x, y) => 1 - Math.abs(along(x, y) + (offset - 0.5) * 6) / 3,
    diamond: (x, y) => 1.1 - (Math.abs(x - cx) + Math.abs(y - cy)) / 9,
    wave: (x, y) =>
      along(x, y) / 9 +
      offset +
      Math.sin((-(x - 4.5) * dy + (y - 4.5) * dx) * 0.9 + phase) * 0.22,
    twin: (x, y) =>
      Math.max(
        0.95 - Math.hypot(x - cx, y - cy) / 5,
        0.95 - Math.hypot(x - cx2, y - cy2) / 5,
      ),
    sweep: (x, y) =>
      ((Math.atan2(y - cy, x - cx) + angle + Math.PI * 4) % (Math.PI * 2)) /
      (Math.PI * 2),
    corners: (x, y) =>
      (Math.abs(x - 4.5) * Math.abs(y - 4.5)) / 14 + (offset - 0.5) * 0.6,
  };
  const shape = shapes[kind];

  // The loops start at 0 - rings: -rings gives -0 when there is no ring,
  // and a deep equality does not take -0 as 0.
  const rings = marginRings(size, 1);
  const cells: GridCell[] = [];
  for (let row = 0 - rings; row < 10 + rings; row++) {
    for (let col = 0 - rings; col < 10 + rings; col++) {
      if (shape(col, row) > (matrix[mod4(row)][mod4(col)] + 0.5) / 16) {
        cells.push({ col, row, span: 1, opacity: DITHER_OPACITY });
      }
    }
  }
  return cells;
}

const MOSAIC_LEVELS = [0, 0, 0.08, 0.16];

/**
 * The faint mosaic under a face: 5×5 tiles of two cells. The 25 tiles of
 * the grid take the first numbers of the generator, thus they are the same
 * at every size. The tiles of the margin come after them.
 */
export function mosaicCells(seed: string, size: number): GridCell[] {
  if (size < MOSAIC_MIN_SIZE) {
    return [];
  }
  const random = rng(hash(`${seed}mosaic`));
  const inner = new Map<string, number>();
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      inner.set(`${x},${y}`, pick(random, MOSAIC_LEVELS));
    }
  }

  const rings = marginRings(size, 2, FACE_MAX_CELL);
  const cells: GridCell[] = [];
  for (let y = 0 - rings; y < 5 + rings; y++) {
    for (let x = 0 - rings; x < 5 + rings; x++) {
      const opacity = inner.get(`${x},${y}`) ?? pick(random, MOSAIC_LEVELS);
      if (opacity > 0) {
        cells.push({ col: x * 2, row: y * 2, span: 2, opacity });
      }
    }
  }
  return cells;
}

type Point = readonly [number, number];

function block(width: number, height: number): Point[] {
  const points: Point[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      points.push([x, y]);
    }
  }
  return points;
}

// The left eye. The right eye is its mirror.
export const EYES = {
  dot: { w: 1, h: 1, cells: block(1, 1) },
  tall: { w: 1, h: 2, cells: block(1, 2) },
  long: { w: 1, h: 3, cells: block(1, 3) },
  square: { w: 2, h: 2, cells: block(2, 2) },
  big: { w: 2, h: 3, cells: block(2, 3) },
  calm: { w: 2, h: 1, cells: block(2, 1) },
  happy: {
    w: 3,
    h: 2,
    cells: [
      [0, 1],
      [1, 0],
      [2, 1],
    ] as Point[],
  },
  plus: {
    w: 3,
    h: 3,
    cells: [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [1, 2],
    ] as Point[],
  },
};

export type Eye = keyof typeof EYES;

// The columns are of the grid. The grid is 10 cells wide, thus a mouth from
// column 5 - n to column 4 + n is at the center.
export const MOUTHS = {
  line2: [
    [4, 0],
    [5, 0],
  ],
  line4: [
    [3, 0],
    [4, 0],
    [5, 0],
    [6, 0],
  ],
  smile: [
    [3, 0],
    [6, 0],
    [4, 1],
    [5, 1],
  ],
  bigSmile: [
    [2, 0],
    [7, 0],
    [3, 1],
    [4, 1],
    [5, 1],
    [6, 1],
  ],
  cup: [
    [3, 0],
    [6, 0],
    [3, 1],
    [4, 1],
    [5, 1],
    [6, 1],
  ],
} satisfies Record<string, Point[]>;

export type Mouth = keyof typeof MOUTHS;

// The order of the keys is part of the drawing: the generator picks a mouth
// by its index.
const MOUTH_NAMES = Object.keys(MOUTHS) as Mouth[];

// The mouths that an eye does not take. A long flat mouth under large eyes
// reads stern.
export const REFUSED: Partial<Record<Eye, Mouth[]>> = {
  // Two dots and a short line are three specks, not a face
  dot: ['line2', 'cup'],
  long: ['line4'],
  square: ['line4'],
  big: ['line4'],
  // Flat eyes over the square smile read as a machine
  calm: ['line4', 'cup'],
  happy: ['line2', 'line4'],
  plus: ['line4'],
};

export function allowed(eye: Eye, mouth: Mouth) {
  return !(REFUSED[eye] ?? []).includes(mouth);
}

const BLUSH_MOUTHS: Mouth[] = ['smile', 'bigSmile', 'cup'];

export type FaceSpec = {
  eye: Eye;
  mouth: Mouth;
  /** The cells between the two eyes */
  gap: number;
  blush: boolean;
  /** The rows between the eyes and the mouth */
  space: number;
};

const mouthRows = (mouth: Mouth) =>
  Math.max(...MOUTHS[mouth].map(([, row]) => row)) + 1;

// The columns that stay empty at each side of a face
export const FACE_MARGIN = 2;

// The eyes of three columns do not fit in the margin with two empty columns
// between them. They leave one column between them, thus each eye starts at
// half a column, and a column and a half stays empty at each side.
export const WIDE_EYES_MARGIN = 1.5;

export function faceOf(seed: string): FaceSpec {
  const random = rng(hash(`${seed}expression`));
  const eye = pick(random, [
    'dot',
    'dot',
    'tall',
    'tall',
    'long',
    'square',
    'square',
    'big',
    'calm',
    'happy',
    'happy',
    'plus',
  ] as const);
  // A smile comes two times as often as the other mouths
  const mouth = pick(
    random,
    [...MOUTH_NAMES, 'smile', 'bigSmile', 'cup'].filter((m): m is Mouth =>
      allowed(eye, m as Mouth),
    ),
  );
  // Dot eyes stay near: far from each other they do not read as a pair.
  // Only the eyes of one column can be far: wider eyes then go too near the
  // edges of the square.
  const wideGap =
    eye === 'dot' || EYES[eye].w === 3 ? 2 : pick(random, [2, 2, 4]);
  const gap = EYES[eye].w === 1 ? wideGap : EYES[eye].w === 3 ? 1 : 2;
  // The order of the calls to the generator is part of the drawing: the
  // blush takes a number only after a smile.
  const blush = BLUSH_MOUTHS.includes(mouth) && random() < 0.2;
  // The happy eyes and a small face get more space above the mouth. Near a
  // smile, the three arcs of the happy eyes make a zigzag.
  const space =
    eye === 'happy'
      ? 2
      : EYES[eye].h + mouthRows(mouth) <= 3 && random() < 0.5
        ? 2
        : 1;
  return { eye, mouth, gap, blush, space };
}

/**
 * The cells of a face, inside the 10×10 grid. The two halves mirror each
 * other: a lopsided face reads as a pattern when it is small.
 */
export function faceCells(spec: FaceSpec): GridCell[] {
  const { w, h, cells } = EYES[spec.eye];
  const eyeRow = Math.floor(
    (10 - (h + spec.space + mouthRows(spec.mouth))) / 2,
  );
  const left = 5 - spec.gap / 2 - w;
  const right = 5 + spec.gap / 2;
  const at = (col: number, row: number, opacity = 1): GridCell => ({
    col,
    row,
    span: 1,
    opacity,
  });

  const result: GridCell[] = [];
  for (const [x, y] of cells) {
    result.push(at(left + x, eyeRow + y), at(right + (w - 1 - x), eyeRow + y));
  }
  for (const [col, row] of MOUTHS[spec.mouth]) {
    result.push(at(col, eyeRow + h + spec.space + row));
  }
  if (spec.blush && left - 1 >= FACE_MARGIN) {
    result.push(at(left - 1, eyeRow + h, 0.3), at(right + w, eyeRow + h, 0.3));
  }
  return result;
}

/**
 * One SVG path for each opacity. A single path has no seam between two
 * cells that touch, and the cells of one path never overlap.
 */
export function pathsByOpacity(
  squares: readonly PixelSquare[],
): { opacity: number; d: string }[] {
  const byOpacity = new Map<number, string>();
  for (const { x, y, side, opacity } of squares) {
    byOpacity.set(
      opacity,
      `${byOpacity.get(opacity) ?? ''}M${x} ${y}h${side}v${side}h${-side}z`,
    );
  }
  return Array.from(byOpacity, ([opacity, d]) => ({ opacity, d }));
}
