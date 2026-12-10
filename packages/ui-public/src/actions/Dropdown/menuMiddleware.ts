import {
  flip,
  type Middleware,
  type OffsetOptions,
  offset,
  type Placement,
  shift,
  size,
} from '@floating-ui/react-dom';

const VIEWPORT_GAP_X = 8;
const VIEWPORT_GAP_Y = 30;

/**
 * The Floating UI middleware of a menu. The menu stays in the viewport: it
 * goes to the other side of its trigger, it moves along the edge of the
 * trigger, and it gets the room of the viewport as its maximum size
 * ("--maxWidth" and "--maxHeight"). The viewport of a plugin is its frame,
 * and a frame can be less wide than a menu.
 */
export function menuMiddleware(
  placement: Placement,
  offsetOptions: OffsetOptions,
): Middleware[] {
  const opensAboveOrBelow = /^(top|bottom)/.test(placement);

  return [
    offset(offsetOptions),
    flip(),
    // We do not shift a menu at the left or at the right of its trigger.
    // shift() then moves it on the y axis, and size() makes it less tall
    // for the same overflow: the two do not agree on the gap.
    ...(opensAboveOrBelow ? [shift({ padding: VIEWPORT_GAP_X })] : []),
    size({
      padding: VIEWPORT_GAP_Y,
      apply({ availableHeight, elements }) {
        const { style, ownerDocument } = elements.floating;
        style.setProperty('--maxHeight', `${Math.max(0, availableHeight)}px`);
        // We do not use "availableWidth": it is the room from the place of
        // the menu, thus a menu that shift() moved gets its own width, and
        // the rounding can cut its longest option.
        style.setProperty(
          '--maxWidth',
          `${ownerDocument.documentElement.clientWidth - 2 * VIEWPORT_GAP_X}px`,
        );
      },
    }),
  ];
}
