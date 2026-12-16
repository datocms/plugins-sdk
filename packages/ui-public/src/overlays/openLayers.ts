import { useLayoutEffect } from 'react';

// The z-index of each layer that is on the page
const openLayers: number[] = [];

/**
 * Counts a layer among the layers on the page, while its component is
 * mounted.
 */
export function useOpenLayer(zIndex: number) {
  useLayoutEffect(() => {
    openLayers.push(zIndex);

    return () => {
      openLayers.splice(openLayers.indexOf(zIndex), 1);
    };
  }, [zIndex]);
}

/**
 * The z-index of the highest layer on the page. A dialog uses it to show
 * over a layer that is not its parent, for example a menu that stays open
 * in a split pane (see `useDialogLayer`).
 */
export function highestZIndex(): number {
  return Math.max(0, ...openLayers);
}
