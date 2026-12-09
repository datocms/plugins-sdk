import { isHotkey } from 'is-hotkey-esm';
import type React from 'react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

/** The input that highlighted an option */
export type HighlightSource = 'keyboard' | 'pointer';

/** The highlighted option, and the input that highlighted it */
export type HighlightedOption = {
  /** The `id` attribute of the option element */
  id: string;
  /**
   * `keyboard` for an arrow key, a search or a call of a highlight
   * function, `pointer` for the pointer. Open a preview of the option only
   * for `keyboard`: the option does not get the focus, so a hover card does
   * not open by itself.
   */
  source: HighlightSource;
};

export type UseActiveDescendantConfig = {
  /** The element that contains the options */
  listRef: React.RefObject<HTMLElement | null>;
  /**
   * The CSS selector of an option in the list. Each option needs an `id`.
   * The order of the options is their order in the document. The arrow keys
   * skip an option with `aria-disabled="true"`.
   * @default '[role="option"]'
   */
  optionSelector?: string;
  /**
   * The search term of the list. When it changes and is not empty, the
   * option with the best rank gets the highlight: see
   * `SEARCH_RANK_ATTRIBUTE`. Give it when the options that do not match
   * render nothing.
   */
  searchTerm?: string;
  /**
   * Picks an option: Enter on the highlighted option, or a call of
   * `pickHighlighted`. The event says which modifier keys are down.
   */
  onPick?: (id: string, event: React.KeyboardEvent<Element>) => void;
};

/**
 * The state and the actions of a list with a highlighted option. Put
 * `highlightedId` in the `aria-activedescendant` attribute of the element
 * that has the focus, and send its keys to `handleKeyDown`.
 */
export type ActiveDescendant = {
  /** The highlighted option, or null */
  highlighted: HighlightedOption | null;
  /**
   * Highlights an option, or removes the highlight with null. On a pointer
   * move, give `{ id, source: 'pointer' }`.
   */
  setHighlighted: (option: HighlightedOption | null) => void;
  /**
   * The `id` of the highlighted option, for the `aria-activedescendant`
   * attribute of the element that has the focus. It is undefined when no
   * option has the highlight. When an option leaves the list, the id can
   * point to it until the next highlight.
   */
  highlightedId: string | undefined;
  /** Highlights the first option, or no option when the list is empty */
  highlightFirst: () => void;
  /**
   * Highlights the next option. After the last option, the first option
   * gets the highlight. With no highlight, the first option gets it.
   */
  highlightNext: () => void;
  /**
   * Highlights the previous option. Before the first option, the last
   * option gets the highlight. With no highlight, the first option gets it.
   */
  highlightPrevious: () => void;
  /** Calls `onPick` with the highlighted option, when there is one */
  pickHighlighted: (event: React.KeyboardEvent<Element>) => void;
  /**
   * Handles Arrow Down, Arrow Up and Enter with no modifier key. Returns
   * true when it handles the key, and then prevents its default action.
   * Stop the propagation yourself when it is necessary. Returns false for
   * the other keys, and for an Enter that confirms the text of an input
   * method.
   */
  handleKeyDown: (event: React.KeyboardEvent<Element>) => boolean;
};

/**
 * The attribute of an option with its rank for the search term, a number
 * (see `searchRank`). A search highlights the option with the highest
 * rank, and the first one in the document among equal ranks. An option
 * without the attribute has the lowest rank. A list that sorts its options
 * by rank needs no attribute: its first option is the best match.
 */
export const SEARCH_RANK_ATTRIBUTE = 'data-search-rank';

function isEnabled(option: HTMLElement) {
  return option.getAttribute('aria-disabled') !== 'true';
}

function rankOf(option: HTMLElement) {
  return Number(option.getAttribute(SEARCH_RANK_ATTRIBUTE) ?? 0);
}

function bestMatch(options: HTMLElement[]) {
  let best: HTMLElement | undefined;

  for (const option of options) {
    if (!best || rankOf(option) > rankOf(best)) {
      best = option;
    }
  }

  return best;
}

/**
 * A list with a highlighted option, where the focus stays in another
 * element: a search field, a menu, a text editor. The highlight is in React
 * state, so the options render it from `highlighted`. The hook attaches no
 * listener: send it the keys of the element that has the focus.
 *
 * The hook reads the options from the document only when the highlight
 * moves and when `searchTerm` changes. It does not watch the list: when the
 * options change for another reason, call `highlightFirst`.
 */
export function useActiveDescendant({
  listRef,
  optionSelector = '[role="option"]',
  searchTerm,
  onPick,
}: UseActiveDescendantConfig): ActiveDescendant {
  const [highlighted, setHighlightedState] = useState<HighlightedOption | null>(
    null,
  );

  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  const getOptions = useCallback(() => {
    const list = listRef.current;

    if (!list) {
      return [];
    }

    return Array.from(
      list.querySelectorAll<HTMLElement>(optionSelector),
    ).filter(isEnabled);
  }, [listRef, optionSelector]);

  // The function reads the options in the document at each move, so a move
  // sees the options that a search removed
  const move = useCallback(
    (
      pick: (options: HTMLElement[], index: number) => HTMLElement | undefined,
    ) => {
      setHighlightedState((current) => {
        const options = getOptions();
        const index = current
          ? options.findIndex((option) => option.id === current.id)
          : -1;
        const next = pick(options, index);

        if (!next) {
          return null;
        }

        if (current?.id === next.id && current.source === 'keyboard') {
          return current;
        }

        return { id: next.id, source: 'keyboard' };
      });
    },
    [getOptions],
  );

  const highlightFirst = useCallback(
    () => move((options) => options[0]),
    [move],
  );

  const highlightBestMatch = useCallback(() => move(bestMatch), [move]);

  const highlightNext = useCallback(
    () =>
      move((options, index) =>
        index === -1 ? options[0] : options[(index + 1) % options.length],
      ),
    [move],
  );

  const highlightPrevious = useCallback(
    () =>
      move((options, index) =>
        index === -1
          ? options[0]
          : options[(index - 1 + options.length) % options.length],
      ),
    [move],
  );

  const pickHighlighted = useCallback(
    (event: React.KeyboardEvent<Element>) => {
      if (
        highlighted &&
        getOptions().some((option) => option.id === highlighted.id)
      ) {
        onPickRef.current?.(highlighted.id, event);
      }
    },
    [highlighted, getOptions],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<Element>) => {
      // The Enter of an input method confirms the text, it does not pick
      if (event.nativeEvent.isComposing) {
        return false;
      }

      if (isHotkey('arrowdown', event.nativeEvent)) {
        highlightNext();
      } else if (isHotkey('arrowup', event.nativeEvent)) {
        highlightPrevious();
      } else if (isHotkey('enter', event.nativeEvent)) {
        pickHighlighted(event);
      } else {
        return false;
      }

      event.preventDefault();
      return true;
    },
    [highlightNext, highlightPrevious, pickHighlighted],
  );

  // The options that do not match the term render nothing. The effect runs
  // after the render, so it sees the options that match and their ranks.
  useEffect(() => {
    if (searchTerm) {
      highlightBestMatch();
    }
  }, [searchTerm, highlightBestMatch]);

  // The pointer is already on the option that it highlights
  useLayoutEffect(() => {
    if (highlighted?.source !== 'keyboard') {
      return;
    }

    getOptions()
      .find((option) => option.id === highlighted.id)
      ?.scrollIntoView({ block: 'nearest' });
  }, [highlighted, getOptions]);

  // The type has no function form, so the public API does not depend on
  // React state
  const setHighlighted = setHighlightedState as (
    option: HighlightedOption | null,
  ) => void;

  return {
    highlighted,
    setHighlighted,
    highlightedId: highlighted?.id,
    highlightFirst,
    highlightNext,
    highlightPrevious,
    pickHighlighted,
    handleKeyDown,
  };
}
