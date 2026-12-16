import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';

const ATTRIBUTE = 'data-element-drag';

/**
 * Marks the page while the user drags an element, so the CSS hides the parts
 * that must not show during a drag (see _InsertGap.css). Call it before the
 * browser makes the picture of the element: the picture then does not have
 * these parts.
 *
 * A monitor removes the mark, and not the draggable element, because an
 * element that goes out of the page during its drag gets no "drop".
 */
export function markElementDrag() {
  const root = document.documentElement;

  root.setAttribute(ATTRIBUTE, '');

  const stop = monitorForElements({
    onDrop: () => {
      root.removeAttribute(ATTRIBUTE);
      stop();
    },
  });
}
