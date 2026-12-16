import type { PointerEvent } from 'react';

// A gap keeps its height when it shows its button (see _InsertGap.css).
// Thus the content does not move and the positions that the script reads
// are stable.

// The value is in px. With this limit, no gap shows its button when the
// pointer is in the middle of a tall item. The CSS shows the buttons with
// NEAR_ATTRIBUTE.
const NEAR_DISTANCE = 100;
const NEAR_ATTRIBUTE = 'data-near';

// The lists with these handlers have this attribute (see RichContent). The
// frame of a field without gaps of its own can have it too, when the lists
// in its blocks have gaps (a single block field, a structured text field).
const LIST_SELECTOR = '[data-gap-list]';

// The value of the attribute is the position of the gap: "before" or
// "after" its item
export const GAP_ATTRIBUTE = 'data-gap';
export const GAP_SELECTOR = `[${GAP_ATTRIBUTE}]`;

// An ancestor with this attribute ends the free margin of the lists in it
// at its right edge (see insertGapMarginBoundaryProps)
export const MARGIN_BOUNDARY_ATTRIBUTE = 'data-gap-margin-boundary';

// An element with this attribute is in the margin: a label does not show
// where it covers the element (see insertGapMarginObstacleProps)
export const MARGIN_OBSTACLE_ATTRIBUTE = 'data-gap-margin-obstacle';

// The attributes and the property that the script writes on a gap, for its
// label in the free margin at the right of the list. The CSS reads them.
export const LABEL_FITS_ATTRIBUTE = 'data-label-fits';
// The script writes it on the gap that adds at the end of the outermost
// list. The CSS always shows the "+" of that gap.
const END_ATTRIBUTE = 'data-gap-end';
const NEAREST_ATTRIBUTE = 'data-nearest';
const SHIFT_PROPERTY = '--InsertGap-shift';

const LABEL_SELECTOR = '.InsertGap__label';

// The value is in px: the labels fit only with this free space between the
// label that ends last and the end of the margin
const LABEL_MARGIN = 8;

// The handlers are on each list. But only the outermost list of the field
// does the calculation, for all the gaps in it: one pass for each move of
// the pointer. The handlers change the DOM directly, so the lists do not
// render again each time that the pointer moves.

function isNested(list: HTMLElement) {
  return Boolean(list.parentElement?.closest(LIST_SELECTOR));
}

// The gaps of `list` itself, not the gaps of the lists in its items
function ownGapsOf(list: HTMLElement) {
  return Array.from(list.querySelectorAll<HTMLElement>(GAP_SELECTOR)).filter(
    (gap) => gap.closest(LIST_SELECTOR) === list,
  );
}

// The item at the start or at the end of the list in `item` that is nearest
// to that edge of `item`. It is null when `item` has no list with gaps that
// shows.
function edgeItemIn(item: Element, edge: 'top' | 'bottom') {
  const lists = Array.from(item.querySelectorAll<HTMLElement>(LIST_SELECTOR))
    .map((list) => ({
      gaps: ownGapsOf(list),
      rect: list.getBoundingClientRect(),
    }))
    .filter(({ gaps, rect }) => gaps.length > 0 && rect.height > 0)
    .sort((a, b) =>
      edge === 'top' ? a.rect.top - b.rect.top : b.rect.bottom - a.rect.bottom,
    );
  const gaps = lists[0]?.gaps ?? [];
  const gap = edge === 'top' ? gaps[0] : gaps[gaps.length - 1];

  return gap?.parentElement ?? null;
}

// How far the zone of a gap goes in the item adjacent to it, from the edge
// of the item that touches the gap. `edge` is that edge.
//
// The zone covers the item, but in a list in the item it covers only the
// item at that edge of the list, and so on for the lists in that item. Thus
// the pointer on the last block of a nested list shows the gap below that
// block and the gaps below the blocks that hold it: all the places where
// the user can add after it. The pointer on another block of the nested
// list shows only the gaps of that block.
function zoneLimitIn(item: Element, edge: 'top' | 'bottom'): number {
  const edgeItem = edgeItemIn(item, edge);

  if (edgeItem) {
    return zoneLimitIn(edgeItem, edge);
  }

  const rect = item.getBoundingClientRect();

  // The zone starts at the top edge of the last item, or it ends at the
  // bottom edge of the first item
  return edge === 'top' ? rect.bottom : rect.top;
}

// The zone ends where the items adjacent to the gap end. Thus, in a list of
// short items, the pointer on an item shows only the two gaps adjacent to
// that item, not the gaps of the items around it (see zoneLimitIn for an
// item with a list in it).
function zoneOf(gap: HTMLElement, { top, bottom, height }: DOMRect) {
  // A gap in a closed block has no box
  if (height === 0) {
    return null;
  }

  // Only the last item has a gap below it, and that gap has no item below
  // it.
  const item = gap.parentElement;
  const itemRect = item?.getBoundingClientRect();
  const isAbove = itemRect ? top < itemRect.top : false;
  const itemAbove = isAbove ? item?.previousElementSibling : item;
  const itemBelow = isAbove ? item : null;

  return {
    top: Math.max(
      top - NEAR_DISTANCE,
      itemAbove ? zoneLimitIn(itemAbove, 'bottom') : Number.NEGATIVE_INFINITY,
    ),
    bottom: Math.min(
      bottom + NEAR_DISTANCE,
      itemBelow ? zoneLimitIn(itemBelow, 'top') : Number.POSITIVE_INFINITY,
    ),
  };
}

/**
 * The index of the value nearest to `y`, or -1 when there are no values.
 * The first value wins a tie.
 */
export function nearestIndex(centers: number[], y: number) {
  let best = -1;

  centers.forEach((center, index) => {
    if (best === -1 || Math.abs(center - y) < Math.abs(centers[best] - y)) {
      best = index;
    }
  });

  return best;
}

// An element with a background or a right border is a surface: a dialog, a
// panel, a card. A label must not go out of the surface of its list.
function isSurface(style: CSSStyleDeclaration) {
  const hasBackground =
    style.backgroundColor !== 'transparent' &&
    style.backgroundColor !== 'rgba(0, 0, 0, 0)';
  const hasRightBorder =
    style.borderRightStyle !== 'none' &&
    Number.parseFloat(style.borderRightWidth) > 0;

  return hasBackground || hasRightBorder;
}

function endsMargin(element: HTMLElement) {
  if (element.hasAttribute(MARGIN_BOUNDARY_ATTRIBUTE)) {
    return true;
  }

  const style = getComputedStyle(element);

  return style.overflowX !== 'visible' || isSurface(style);
}

type Margin = {
  // The nearest ancestor that ends the margin: a boundary, an element that
  // clips on the x axis, or a surface. null is the viewport.
  end: HTMLElement | null;
  obstacles: HTMLElement[];
  // The right padding of the outermost list, in px. The items of the list
  // end before it.
  listPadding: number;
};

// The margin of each outermost list. The script finds it one time for each
// visit of the pointer, because it reads the styles of the ancestors. The
// page around the list can change between two visits.
const margins = new WeakMap<HTMLElement, Margin>();

function marginOf(root: HTMLElement) {
  let margin = margins.get(root);

  if (!margin) {
    let end = root.parentElement;

    while (end && !endsMargin(end)) {
      end = end.parentElement;
    }

    margin = {
      end,
      obstacles: Array.from(
        (end ?? document).querySelectorAll<HTMLElement>(
          `[${MARGIN_OBSTACLE_ATTRIBUTE}]`,
        ),
      ),
      listPadding: Number.parseFloat(getComputedStyle(root).paddingRight) || 0,
    };
    margins.set(root, margin);
  }

  return margin;
}

function marginEndOf({ end }: Margin) {
  if (!end) {
    return document.documentElement.clientWidth;
  }

  // A boundary ends the margin at its border, the other elements end it
  // inside their border and before their scrollbar
  const { left, right } = end.getBoundingClientRect();

  return end.hasAttribute(MARGIN_BOUNDARY_ATTRIBUTE)
    ? right
    : left + end.clientLeft + end.clientWidth;
}

type Box = Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>;

/** The two boxes have a common point. An edge that touches counts. */
export function overlaps(a: Box, b: Box) {
  return (
    a.left <= b.right &&
    b.left <= a.right &&
    a.top <= b.bottom &&
    b.top <= a.bottom
  );
}

// The CSS moves a gap by its shift only when the labels fit. The script
// writes the two values, thus it reads them from the element, with no
// layout.
function appliedShiftOf(gap: HTMLElement) {
  return gap.hasAttribute(LABEL_FITS_ATTRIBUTE)
    ? Number.parseFloat(gap.style.getPropertyValue(SHIFT_PROPERTY)) || 0
    : 0;
}

// The box of a label when its gap is in the column: the label moves with
// its gap, only on the x axis
function boxInColumn(label: DOMRect, move: number): Box {
  return {
    top: label.top,
    right: label.right + move,
    bottom: label.bottom,
    left: label.left + move,
  };
}

// The points on the middle line of a box, from its left edge to its right
// edge. The corners are not in the list, because the menu of a gap opens
// below the gap and it can cover the lower corners of the label.
function pointsOnMiddleLine({ top, right, bottom, left }: Box) {
  const y = (top + bottom) / 2;

  return [0, 0.25, 0.5, 0.75, 1].map((part) => ({
    x: left + 1 + part * (right - left - 2),
    y,
  }));
}

/**
 * The label of a gap would cover something in the margin: a column at the
 * side of the list, a panel, a button. `box` is the box of the label. The
 * elements around the list, the elements of the list and the gaps can be
 * in it. The elements of the list are in the gutter of their items, for
 * example a grip, and the label of a gap can show above them. Mark an
 * element of the list that the label must not cover as an obstacle (see
 * insertGapMarginObstacleProps). The function gives false when it cannot
 * know: a point of the box is out of the window.
 */
function coversSomething(root: HTMLElement, box: Box) {
  return pointsOnMiddleLine(box).some(({ x, y }) => {
    // The elements at the point, from the top one. The first element
    // around the list is the surface of the list: the elements after it
    // are behind the surface, for example the page behind a dialog.
    for (const element of document.elementsFromPoint(x, y)) {
      if (element.contains(root)) {
        return false;
      }

      if (root.contains(element)) {
        continue;
      }

      if (!element.closest(GAP_SELECTOR)) {
        return true;
      }
    }

    return false;
  });
}

// Another layer covers the gap, for example a dialog above the page. Then
// the script cannot see what is in the margin of the gap.
function isCovered(root: HTMLElement, rect: DOMRect) {
  const top = document.elementFromPoint(
    rect.left + rect.width / 2,
    rect.top + rect.height / 2,
  );

  return Boolean(top) && !root.contains(top) && !top?.contains(root);
}

type LabelledGap = {
  gap: HTMLElement;
  rect: DOMRect;
  isNear: boolean;
  // The right edge of the item that renders the gap
  itemRight: number;
  label: DOMRect | undefined;
};

function writeAttribute(element: HTMLElement, name: string, value: boolean) {
  if (value !== element.hasAttribute(name)) {
    element.toggleAttribute(name, value);
  }
}

// When the margin has space for the labels, the gaps move to one column:
// the gutter at the right of the items of the outermost list. A gap whose
// label covers an obstacle does not change. Only the nearest gap shows its
// label, so two gaps near each other do not show two labels. With no
// pointer (`y` is null), the nearest gap does not change.
//
// The gaps that show (near the pointer, or at the end of the list) also
// look at what is in the margin: a gap whose label covers something does
// not change. The other gaps do not look, because that read is slow.
function writeMarginLabels(
  root: HTMLElement,
  rootRight: number,
  gaps: LabelledGap[],
  endGap: HTMLElement | null,
  y: number | null,
) {
  const margin = marginOf(root);
  const itemsEnd = rootRight - margin.listPadding;

  const columnGaps = gaps
    .filter(({ rect }) => rect.height > 0)
    .map((labelled) => {
      const { gap, itemRight, label } = labelled;
      // The distance from the items of the outermost list to the item of
      // the gap: the gap goes out by it
      const shift = Math.round(itemsEnd - itemRight);

      return {
        ...labelled,
        shift,
        labelInColumn: label && boxInColumn(label, shift - appliedShiftOf(gap)),
      };
    });

  const labelEnds = columnGaps.flatMap(({ labelInColumn }) =>
    labelInColumn ? [labelInColumn.right] : [],
  );
  const hasRoom =
    labelEnds.length > 0 &&
    Math.max(...labelEnds) + LABEL_MARGIN <= marginEndOf(margin);
  const obstacles = hasRoom
    ? margin.obstacles
        .map((obstacle) => obstacle.getBoundingClientRect())
        // An obstacle that does not show has no box
        .filter(({ width, height }) => width > 0 || height > 0)
    : [];

  const near = columnGaps.filter(({ isNear }) => isNear);
  const nearest =
    y === null
      ? undefined
      : near[
          nearestIndex(
            near.map(({ rect }) => rect.top + rect.height / 2),
            y,
          )
        ];

  // Read first, then write, so the browser does the layout only one time
  const fits = columnGaps.map(({ gap, rect, isNear, labelInColumn }) => {
    if (
      !hasRoom ||
      !labelInColumn ||
      obstacles.some((obstacle) => overlaps(obstacle, labelInColumn))
    ) {
      return false;
    }

    if (!isNear && gap !== endGap) {
      return true;
    }

    return isCovered(root, rect)
      ? gap.hasAttribute(LABEL_FITS_ATTRIBUTE)
      : !coversSomething(root, labelInColumn);
  });

  columnGaps.forEach(({ gap, shift }, index) => {
    const shiftValue = `${shift}px`;

    if (gap.style.getPropertyValue(SHIFT_PROPERTY) !== shiftValue) {
      gap.style.setProperty(SHIFT_PROPERTY, shiftValue);
    }

    writeAttribute(gap, LABEL_FITS_ATTRIBUTE, fits[index]);

    if (y !== null) {
      writeAttribute(gap, NEAREST_ATTRIBUTE, gap === nearest?.gap);
    }
  });
}

// The last gap of the outermost list itself, when it is below its item. The
// gaps of the nested lists do not count, so a page does not fill with "+"
// buttons.
function endGapOf(root: HTMLElement, gaps: HTMLElement[]) {
  const ownGaps = gaps.filter((gap) => gap.closest(LIST_SELECTOR) === root);
  const last = ownGaps[ownGaps.length - 1];

  return last?.getAttribute(GAP_ATTRIBUTE) === 'after' ? last : null;
}

// `y` is the position of the pointer. It is null when the pointer is not
// on the list: then the gaps near the pointer do not change.
function update(root: HTMLElement, y: number | null) {
  const gaps = Array.from(root.querySelectorAll<HTMLElement>(GAP_SELECTOR));
  const rootRight = root.getBoundingClientRect().right;

  // Read all the positions first, then write, so the browser does the
  // layout only one time
  const states = gaps.map((gap): LabelledGap => {
    const rect = gap.getBoundingClientRect();
    const zone = y === null ? null : zoneOf(gap, rect);

    return {
      gap,
      rect,
      isNear: zone && y !== null ? y >= zone.top && y <= zone.bottom : false,
      itemRight: gap.parentElement?.getBoundingClientRect().right ?? 0,
      label: gap.querySelector(LABEL_SELECTOR)?.getBoundingClientRect(),
    };
  });

  const endGap = endGapOf(root, gaps);

  for (const { gap, isNear } of states) {
    writeAttribute(gap, END_ATTRIBUTE, gap === endGap);

    if (y !== null) {
      writeAttribute(gap, NEAR_ATTRIBUTE, isNear);
    }
  }

  writeMarginLabels(root, rootRight, states, endGap, y);
}

// The margin can change while the pointer is not on the list. Thus this
// pass reads the margin again, and it does not keep it.
function updateAtRest(root: HTMLElement) {
  margins.delete(root);
  update(root, null);
  margins.delete(root);
}

// The margin can change its size while the list does not, for example when
// a panel opens at the side of a centered form. A label that does not fit
// any more must go: at the right, it makes the page scroll to the side.
function watchMargin(root: HTMLElement, onChange: () => void) {
  // jsdom has no ResizeObserver
  if (typeof ResizeObserver === 'undefined') {
    return () => {};
  }

  // The observer also calls the function when it starts
  const observer = new ResizeObserver(onChange);
  const { end } = marginOf(root);
  margins.delete(root);

  observer.observe(root);
  if (end) {
    observer.observe(end);
  }
  window.addEventListener('resize', onChange);

  return () => {
    observer.disconnect();
    window.removeEventListener('resize', onChange);
  };
}

// The lists whose margin has a watch
const watchedRoots = new WeakSet<HTMLElement>();

// A list with no gap at its end has no watch when it shows (see
// watchEndGap). It gets one the first time that the pointer is on it,
// because no label shows before that. The watch stops when the list goes
// out of the page: its size then changes to 0.
function watchVisitedList(root: HTMLElement) {
  if (watchedRoots.has(root)) {
    return;
  }

  watchedRoots.add(root);

  let frame = 0;
  const stop = watchMargin(root, () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (root.isConnected) {
        updateAtRest(root);
      } else {
        watchedRoots.delete(root);
        stop();
      }
    });
  });
}

/**
 * The gap at the end of an outermost list always shows its "+" (see
 * _InsertGap.css). Thus the script must find that gap, and put it at its
 * position in the margin, also when the pointer is not on the list. This
 * function sets the gaps of the list of `gap` when `gap` shows, and when
 * the list, its margin or the window changes its size. It does nothing for a gap of a
 * nested list. It gives the function that stops the watch.
 */
export function watchEndGap(gap: HTMLElement) {
  const root = gap.closest<HTMLElement>(LIST_SELECTOR);

  // jsdom has no ResizeObserver
  if (!root || isNested(root) || typeof ResizeObserver === 'undefined') {
    return undefined;
  }

  let frame = 0;

  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => updateAtRest(root));
  };

  const stopMargin = watchMargin(root, schedule);
  watchedRoots.add(root);
  // The script cannot see what is in the margin of a gap that is out of the
  // window. Thus it looks again when the gap comes in the window.
  const intersectionObserver = new IntersectionObserver(schedule);

  // The observer also calls the function when it starts
  intersectionObserver.observe(gap);

  return () => {
    cancelAnimationFrame(frame);
    stopMargin();
    watchedRoots.delete(root);
    intersectionObserver.disconnect();
  };
}

function clear(root: HTMLElement) {
  root
    .querySelectorAll(`[${NEAR_ATTRIBUTE}], [${NEAREST_ATTRIBUTE}]`)
    .forEach((gap) => {
      gap.removeAttribute(NEAR_ATTRIBUTE);
      gap.removeAttribute(NEAREST_ATTRIBUTE);
    });
}

// The last position of the pointer in each field, until the next frame
const pendingY = new WeakMap<HTMLElement, number>();

export function handlePointerMoveList(event: PointerEvent<HTMLElement>) {
  // On touch devices the gaps always show their buttons (see the CSS)
  if (event.pointerType === 'touch') {
    return;
  }

  // The event goes up from a nested list to the outermost list. Only the
  // outermost list does the calculation.
  const root = event.currentTarget;

  if (isNested(root)) {
    return;
  }

  watchVisitedList(root);

  const isScheduled = pendingY.has(root);

  pendingY.set(root, event.clientY);

  if (isScheduled) {
    return;
  }

  requestAnimationFrame(() => {
    const y = pendingY.get(root);
    pendingY.delete(root);

    if (y !== undefined) {
      update(root, y);
    }
  });
}

export function handlePointerLeaveList(event: PointerEvent<HTMLElement>) {
  // When the pointer goes out of a nested list, it is still in the
  // outermost list, which sets the near gaps again
  const root = event.currentTarget;

  if (isNested(root)) {
    return;
  }

  pendingY.delete(root);
  margins.delete(root);
  clear(root);
}
