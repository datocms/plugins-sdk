import {
  draggable,
  type ElementEventBasePayload,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import { disableNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/utils/disable-native-drag-preview';
import { useCallback, useEffect, useRef, useState } from 'react';
import { enableAutoScrollAround } from './autoScroll';
import { markElementDrag } from './markElementDrag';
import type { DragData, RefCallback } from './types';

export type DragPreview =
  // The browser makes a picture of the element (the default)
  | 'element'
  // The browser shows no picture: the element itself shows the drag
  | 'none'
  // An element that the browser shows as the picture. The function runs
  // when the drag starts. For an element in the page, the pointer stays at
  // the same place on the picture.
  | (() => Element | null);

export type UseDraggableArgs = {
  // The data that the drop targets and the monitors receive. The function
  // runs when the drag starts.
  getData: () => DragData;
  disabled?: boolean;
  // When true, the user can drag the element only from the element that you
  // give to `handleRef`. The element is not draggable until the handle is in
  // the DOM.
  handle?: boolean;
  preview?: DragPreview;
  onDragStart?: (payload: ElementEventBasePayload) => void;
  onDrop?: (payload: ElementEventBasePayload) => void;
};

export type UseDraggableResult = {
  // Give it to the element that moves
  ref: RefCallback;
  // Give it to the element that the user drags, when `handle` is true
  handleRef: RefCallback;
  isDragging: boolean;
};

// A checkbox or a radio button takes no caret, thus a press on it can still
// start a drag
const TEXT_FIELD =
  'input:not([type="checkbox"], [type="radio"]), textarea, [contenteditable]:not([contenteditable="false"])';

/**
 * Removes `draggable` from the element while the pointer is down on a text
 * field in it. Firefox does not place the caret or select text with the
 * mouse in a field inside a `draggable="true"` element.
 *
 * @returns A function that removes the listeners
 */
const keepTextFieldsSelectable = (element: HTMLElement) => {
  const restore = () => {
    window.removeEventListener('pointerup', restore, true);
    window.removeEventListener('pointercancel', restore, true);
    element.draggable = true;
  };

  const onPointerDown = (event: PointerEvent) => {
    const field =
      event.target instanceof Element ? event.target.closest(TEXT_FIELD) : null;

    // The field must be in the element. A handle in a Structured Text editor
    // is in a contenteditable root, which closest() also finds.
    if (!field || !element.contains(field)) {
      // Firefox does not always send a pointerup (for example, after a
      // context menu), thus a press out of a field sets the attribute again
      restore();
      return;
    }

    element.draggable = false;
    window.addEventListener('pointerup', restore, true);
    window.addEventListener('pointercancel', restore, true);
  };

  element.addEventListener('pointerdown', onPointerDown, true);

  return () => {
    element.removeEventListener('pointerdown', onPointerDown, true);
    window.removeEventListener('pointerup', restore, true);
    window.removeEventListener('pointercancel', restore, true);
  };
};

// The hook registers the element again only when the element, the handle or
// `disabled` change: the callbacks always run with their last value.
export function useDraggable({
  getData,
  disabled = false,
  handle = false,
  preview = 'element',
  onDragStart,
  onDrop,
}: UseDraggableArgs): UseDraggableResult {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [handleElement, setHandleElement] = useState<HTMLElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const latest = useRef({ getData, preview, onDragStart, onDrop });
  latest.current = { getData, preview, onDragStart, onDrop };

  useEffect(() => {
    if (!element || disabled || (handle && !handleElement)) {
      return;
    }

    let disableAutoScroll: (() => void) | null = null;

    const stopKeepingTextFieldsSelectable = keepTextFieldsSelectable(element);
    const unregister = draggable({
      element,
      // A handle that is in the DOM is always the handle, also when the
      // element does not wait for it
      dragHandle: handleElement ?? undefined,
      getInitialData: () => latest.current.getData(),
      onGenerateDragPreview: ({ nativeSetDragImage, location }) => {
        const { preview } = latest.current;

        markElementDrag();

        if (preview === 'none') {
          disableNativeDragPreview({ nativeSetDragImage });
        } else if (typeof preview === 'function') {
          const image = preview();

          if (image && nativeSetDragImage) {
            const { clientX, clientY } = location.initial.input;
            const rect = image.isConnected
              ? image.getBoundingClientRect()
              : null;

            nativeSetDragImage(
              image,
              rect ? clientX - rect.left : 0,
              rect ? clientY - rect.top : 0,
            );
          }
        }
      },
      onDragStart: (payload) => {
        disableAutoScroll = enableAutoScrollAround(element);
        setIsDragging(true);
        latest.current.onDragStart?.(payload);
      },
      onDrop: (payload) => {
        disableAutoScroll?.();
        disableAutoScroll = null;
        setIsDragging(false);
        latest.current.onDrop?.(payload);
      },
    });

    // The effect can return only one cleanup function, thus combine() makes
    // one function that calls the two. unregister() gives the element back
    // its original "draggable" attribute. The other function removes the
    // pointerup listener: without it, a pointerup after the cleanup sets
    // "draggable" to true on an element that is not draggable.
    return combine(stopKeepingTextFieldsSelectable, unregister);
  }, [element, handleElement, handle, disabled]);

  const ref = useCallback<RefCallback>((node) => setElement(node), []);
  const handleRef = useCallback<RefCallback>(
    (node) => setHandleElement(node),
    [],
  );

  return { ref, handleRef, isDragging };
}
