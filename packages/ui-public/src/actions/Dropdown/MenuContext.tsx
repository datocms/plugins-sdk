import React, {
  createContext,
  type SyntheticEvent,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import type {
  HighlightedOption,
  HighlightSource,
} from '../../hooks/useActiveDescendant';

// The highlighted option of the menu, for the options. Each option subscribes to
// it and renders again only when its own state changes: a move of the
// highlight renders two options, not the full menu.
type HighlightStore = {
  get: () => HighlightedOption | null;
  subscribe: (listener: () => void) => () => void;
};

/** What the menu knows about one of its options */
export type RegisteredOption = {
  // Runs on Enter
  pick: (event: SyntheticEvent) => void;
  // The pick opens a submenu, thus Arrow Right picks the option too
  hasSubmenu: boolean;
};

type Context = {
  searchTerm: string;
  // Adds an option to the menu. Returns the function that removes it.
  registerOption: (id: string, option: RegisteredOption) => () => void;
  // Moves the focus to the search field of the menu, or to the menu
  focusMenu: () => void;
  highlightStore: HighlightStore;
  setHighlighted: (option: HighlightedOption | null) => void;
};

const MenuContext = createContext<Context>({
  searchTerm: '',
  registerOption: () => () => {},
  focusMenu: () => {},
  highlightStore: { get: () => null, subscribe: () => () => {} },
  setHighlighted: () => {},
});

export default MenuContext;

// The text in the search field of the menu. A child of a Menu uses it to
// choose the options to render (for example, a short list while the field
// is empty).
export function useMenuSearchTerm() {
  return useContext(MenuContext).searchTerm;
}

// A store with a stable identity, so the value of the context does not change
// when the highlight moves
export function useHighlightStore(
  highlighted: HighlightedOption | null,
): HighlightStore {
  const highlightedRef = useRef(highlighted);
  const [listeners] = useState(() => new Set<() => void>());
  const [store] = useState<HighlightStore>(() => ({
    get: () => highlightedRef.current,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  }));

  useLayoutEffect(() => {
    highlightedRef.current = highlighted;

    for (const listener of Array.from(listeners)) {
      listener();
    }
  }, [highlighted, listeners]);

  return store;
}

// The input that highlighted the option, or null when it has no highlight
export function useOptionHighlightSource(id: string): HighlightSource | null {
  const { highlightStore } = useContext(MenuContext);

  const [source, setSource] = useState<HighlightSource | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const highlighted = highlightStore.get();
      setSource(highlighted?.id === id ? highlighted.source : null);
    };

    update();
    return highlightStore.subscribe(update);
  }, [highlightStore, id]);

  return source;
}
