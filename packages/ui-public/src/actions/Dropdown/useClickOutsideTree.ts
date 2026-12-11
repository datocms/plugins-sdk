import type React from 'react';
import { useCallback, useRef } from 'react';
import { useClickOutside } from '../../hooks/useClickOutside';

type PressHandlers = {
  onMouseDown: (event: React.SyntheticEvent) => void;
  onTouchStart: (event: React.SyntheticEvent) => void;
};

/**
 * `useClickOutside` for an element whose content opens overlays (a menu,
 * the calendar of a date input). Give `ref` and `pressHandlers` to the
 * element.
 *
 * An overlay is in a Portal: in the DOM, it is out of the element. Thus
 * `useClickOutside` alone takes a press in an overlay for a press out of
 * the element. But React gives the events of a Portal to the components
 * around the Portal, not to the DOM elements around it:
 * https://react.dev/reference/react-dom/createPortal#caveats
 * Thus `pressHandlers` get each press in the element and in its overlays,
 * and no other press. The hook does not call `handler` for these.
 *
 * A press on a day of the calendar, from step 1 to step 4:
 *
 * ```text
 * document                        4. `useClickOutside` gets the press. The
 * +-- body                           day is not in the element, but step 3
 *     |                              noted this press: no call to `handler`.
 *     +-- root of React
 *     |   +-- element  <----+     3. `pressHandlers` note the press.
 *     |                     |
 *     +-- Portal  ----------+     2. React gets the press, and gives it to
 *         +-- calendar               the components around the Portal.
 *             +-- day             1. The press starts here and goes up.
 * ```
 *
 * For a press on the page, there is no step 3: the hook calls `handler`.
 */
export function useClickOutsideTree<T extends HTMLElement>(
  handler: (event: MouseEvent | TouchEvent) => void,
) {
  // The browser makes one event object for a press and gives it to each
  // listener. Thus `!==` tells if two listeners got two different presses.
  const pressInTreeRef = useRef<Event | null>(null);

  const notePressInTree = useCallback((event: React.SyntheticEvent) => {
    pressInTreeRef.current = event.nativeEvent;
  }, []);

  const handleClickOutsideElement = useCallback(
    (event: MouseEvent | TouchEvent) => {
      // A press in the tree is already in `pressInTreeRef` here. An event
      // goes up in the DOM from its target to the document. React listens
      // on its root container and on the container of each Portal:
      // https://legacy.reactjs.org/blog/2020/10/20/react-v17.html#changes-to-event-delegation
      // The two are below the document, where `useClickOutside` listens.
      // Thus the handlers of React always run first.
      if (event !== pressInTreeRef.current) {
        handler(event);
      }
    },
    [handler],
  );

  const ref = useClickOutside<T>(handleClickOutsideElement);

  const pressHandlers: PressHandlers = {
    onMouseDown: notePressInTree,
    onTouchStart: notePressInTree,
  };

  return { ref, pressHandlers };
}
