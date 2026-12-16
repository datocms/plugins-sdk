import classNames from 'classnames';
import { isHotkey } from 'is-hotkey-esm';
import React, {
  type SyntheticEvent,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { tabbable } from 'tabbable';
import { useActiveDescendant } from '../../hooks/useActiveDescendant';
import { useTranslation } from '../../i18n';
import { type Message, type TextMessage } from '../../Message';
import { isTextField } from '../Actions/registry';
import DropdownContext from './DropdownContext';
import MenuContext, {
  type RegisteredOption,
  useHighlightStore,
} from './MenuContext';
import { MenuPanel, MenuSearch } from './MenuParts';
import { useTriggerLang } from './useTriggerLang';

/**
 * The search field of a menu: "auto" shows it when the menu has more than
 * 5 options, "true" always shows it, and "{ placeholder }" always shows it
 * with that text.
 */
export type ContextualSearch = 'auto' | boolean | { placeholder: TextMessage };

/** The relation of a submenu with the option that opens it */
type SubmenuOfOption = {
  // The id of the option: its label is the name of the submenu
  optionId: string | undefined;
  // A key opened the submenu: it gets the focus, and its first option gets
  // the highlight
  openedByKey: boolean;
  // Closes the submenu and goes back to the option
  onBack: () => void;
};

type Props = {
  children: React.ReactNode;
  noOverflowHidden?: boolean;
  contextualSearch?: ContextualSearch;
  minWidth?: number;
  optionPaddingY?: number;
  // Only for a submenu. Without it, the menu is the main menu of a dropdown:
  // it gets the ID that the trigger refers to, and it always gets the focus
  // on open.
  submenu?: SubmenuOfOption;
  // A title at the top of the panel (the menu on a small screen)
  title?: Message;
  // True when the menu is at its place next to its trigger. Until then, the
  // menu is at the top of the page, and a focus or a scroll in it scrolls
  // the page to the top.
  isPositioned: boolean;
};

// An option of a submenu is in another menu, in a portal, so it is not in
// this list
const OPTION_SELECTOR = '.Dropdown__menu__option';

// The parts of the menu itself. The arrow keys move through the options,
// and the focus stays in the search field or on the menu.
const MENU_PARTS_SELECTOR = `${OPTION_SELECTOR}, .Dropdown__menu__search`;

// The keys that move through the options
const ARROW_KEYS = ['arrowdown', 'arrowup'];

/**
 * The control of the content that the Tab key goes to from `from`:
 * undefined after the last control, and before the first one with
 * `backwards`. The controls are the fields and the buttons that the content
 * adds to the menu: a small form, the buttons of a footer. From the menu or
 * from its search field, the Tab key goes to the first control.
 */
function nextContentControl(menu: Element, from: Element, backwards: boolean) {
  const controls: Element[] = tabbable(menu).filter(
    (element) => !element.closest(MENU_PARTS_SELECTOR),
  );
  const index = controls.indexOf(from);

  return backwards ? controls[index - 1] : controls[index + 1];
}

/**
 * The options of the menu and the functions that pick them. The menu needs
 * the number of the options to show its search field.
 */
function useOptionRegistry() {
  const [options] = useState(() => new Map<string, RegisteredOption>());
  const [optionCount, setOptionCount] = useState(0);

  const registerOption = useCallback(
    (id: string, option: RegisteredOption) => {
      options.set(id, option);
      setOptionCount((count) => count + 1);

      return () => {
        options.delete(id);
        setOptionCount((count) => count - 1);
      };
    },
    [options],
  );

  const pickOption = useCallback(
    (id: string, event: SyntheticEvent) => options.get(id)?.pick(event),
    [options],
  );

  const hasSubmenu = useCallback(
    (id: string) => options.get(id)?.hasSubmenu ?? false,
    [options],
  );

  return { optionCount, registerOption, pickOption, hasSubmenu };
}

export default function MenuContent({
  children,
  noOverflowHidden,
  contextualSearch = 'auto',
  minWidth,
  optionPaddingY,
  submenu,
  title,
  isPositioned,
}: Props) {
  const { t, tm, tc } = useTranslation();
  const isRoot = !submenu;
  const submenuOpenedByKey = submenu?.openedByKey ?? false;
  const onBack = submenu?.onBack;
  const { closeMenu, triggerId, menuId } = useContext(DropdownContext);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const { optionCount, registerOption, pickOption, hasSubmenu } =
    useOptionRegistry();

  const menuRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const {
    highlighted,
    setHighlighted,
    highlightedId,
    highlightFirst,
    pickHighlighted,
    handleKeyDown: handleListKeyDown,
  } = useActiveDescendant({
    listRef: contentRef,
    optionSelector: OPTION_SELECTOR,
    searchTerm,
    onPick: pickOption,
  });
  const highlightStore = useHighlightStore(highlighted);

  // While the search field has a term, the menu keeps its size from before the
  // search. If the list becomes shorter, the menu does not move (for example,
  // a menu above its trigger does not go below it) and the pointer stays on
  // the menu, so a submenu does not close.
  const [sizeBeforeSearch, setSizeBeforeSearch] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value: string = e.target.value;

    if (value && menuRef.current) {
      // The computed size, as "min-width" and "min-height" use it (without
      // the padding and the border of the menu)
      const { width, height } = window.getComputedStyle(menuRef.current);
      const size = { width: parseFloat(width), height: parseFloat(height) };
      setSizeBeforeSearch((old) => old ?? size);
    } else if (!value) {
      setSizeBeforeSearch(null);
    }

    setSearchTerm(value);
  }, []);

  const lang = useTriggerLang();

  const showSearch =
    (contextualSearch === 'auto' && optionCount > 5) ||
    contextualSearch === true ||
    typeof contextualSearch === 'object';
  const searchPlaceholder =
    typeof contextualSearch === 'object'
      ? contextualSearch.placeholder
      : undefined;

  // The trigger shows its focus ring only for a key, and it has the focus
  // until the effect below moves the focus into the menu.
  const openedByKeyRef = useRef(false);

  useLayoutEffect(() => {
    openedByKeyRef.current = Boolean(
      triggerId &&
        document.getElementById(triggerId)?.matches(':focus-visible'),
    );
  }, [triggerId]);

  // A menu that a key opened has its first option highlighted, thus Enter
  // picks it at once
  useEffect(() => {
    const openedByKey = isRoot ? openedByKeyRef.current : submenuOpenedByKey;

    if (isPositioned && openedByKey) {
      highlightFirst();
    }
  }, [isRoot, submenuOpenedByKey, isPositioned, highlightFirst]);

  const focusMenu = useCallback(() => {
    (searchInputRef.current ?? menuRef.current)?.focus();
  }, []);

  // Do not use "autoFocus": React calls it before Portal attaches the menu to
  // the document, and focus has no effect on a detached element. Without a
  // search field, the main menu gets the focus, so that the keyboard can
  // move through the options. A submenu that the pointer opened does not get
  // it: the arrow keys then stay in the menu of its option.
  useEffect(() => {
    if (isPositioned && (showSearch || isRoot || submenuOpenedByKey)) {
      focusMenu();
    }
  }, [showSearch, isRoot, submenuOpenedByKey, isPositioned, focusMenu]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      const target = event.target as Element;

      // A key in an overlay that the content opens (the calendar of a date
      // input) comes here through the React tree, and the overlay is out
      // of the element of the menu. The overlay handles its keys.
      if (!event.currentTarget.contains(target)) {
        return;
      }

      const isTab = isHotkey(['tab', 'shift+tab'], event.nativeEvent);
      const control =
        isTab && menuRef.current
          ? nextContentControl(menuRef.current, target, event.shiftKey)
          : undefined;

      if (control instanceof HTMLElement) {
        event.preventDefault();
        event.stopPropagation();
        control.focus();

        // As the Tab key of the browser does in a text field
        if (control instanceof HTMLInputElement) {
          control.select();
        }

        return;
      }

      const isEscape = isHotkey('escape', event.nativeEvent);

      if (isEscape && onBack) {
        event.preventDefault();
        event.stopPropagation();
        onBack();
        return;
      }

      if (isEscape || isTab) {
        event.preventDefault();
        event.stopPropagation();

        // Move the focus back to the trigger before the menu closes. Do it
        // here: when the cleanup of an effect runs, React has already
        // removed the menu.
        if (triggerId) {
          document.getElementById(triggerId)?.focus();
        }

        closeMenu();
        return;
      }

      const inControl =
        target !== menuRef.current && target !== searchInputRef.current;

      if (inControl) {
        const isArrow = isHotkey(ARROW_KEYS, event.nativeEvent);

        if (isArrow && !isTextField(target) && !event.defaultPrevented) {
          // A button of the content does not use the arrow keys: they go
          // back to the options, with the focus.
          focusMenu();
        } else {
          // The key is a key of the control: Enter submits the form of a
          // field and presses a button. The keys of the list stop here, so
          // a list of the page around the dropdown does not get them.
          if (isArrow || isHotkey('enter', event.nativeEvent)) {
            event.stopPropagation();
          }

          return;
        }
      }

      // In a search field with a text, the two keys move the text cursor
      if (!searchInputRef.current?.value) {
        const opensSubmenu =
          isHotkey('arrowright', event.nativeEvent) &&
          highlightedId !== undefined &&
          hasSubmenu(highlightedId);
        const goesBack = isHotkey('arrowleft', event.nativeEvent) && onBack;

        if (opensSubmenu || goesBack) {
          event.preventDefault();
          event.stopPropagation();

          if (opensSubmenu) {
            pickHighlighted(event);
          } else {
            onBack?.();
          }

          return;
        }
      }

      // In the search field, Space types a space
      if (
        isHotkey('space', event.nativeEvent) &&
        event.target === menuRef.current
      ) {
        event.preventDefault();
        event.stopPropagation();
        pickHighlighted(event);
        return;
      }

      if (handleListKeyDown(event)) {
        event.stopPropagation();
      }
    },
    [
      closeMenu,
      triggerId,
      onBack,
      focusMenu,
      highlightedId,
      hasSubmenu,
      pickHighlighted,
      handleListKeyDown,
    ],
  );

  const menuContext = useMemo(
    () => ({
      searchTerm,
      registerOption,
      focusMenu,
      highlightStore,
      setHighlighted,
    }),
    [searchTerm, registerOption, focusMenu, highlightStore, setHighlighted],
  );

  return (
    <MenuPanel
      id={isRoot ? menuId : undefined}
      role="menu"
      aria-labelledby={submenu ? submenu.optionId : triggerId}
      aria-activedescendant={showSearch ? undefined : highlightedId}
      lang={lang}
      tabIndex={-1}
      ref={menuRef}
      onKeyDown={handleKeyDown}
      className={classNames(noOverflowHidden && 'Dropdown__menu--no-overflow')}
      style={
        {
          minWidth: sizeBeforeSearch
            ? `${sizeBeforeSearch.width}px`
            : minWidth
              ? `${minWidth}px`
              : undefined,
          // The menu can be smaller than its height before the search only
          // if the space on the page is now smaller
          minHeight: sizeBeforeSearch
            ? `min(${sizeBeforeSearch.height}px, var(--Dropdown-content-max-height, 100vh))`
            : undefined,
          '--Dropdown-item-padding-y': optionPaddingY
            ? `${optionPaddingY}px`
            : undefined,
        } as React.CSSProperties
      }
    >
      {title && <div className="Dropdown__menu__title">{tc(title)}</div>}
      {showSearch && (
        <MenuSearch
          ref={searchInputRef}
          value={searchTerm || ''}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-activedescendant={highlightedId}
          placeholder={
            searchPlaceholder ? tm(searchPlaceholder) : t('dropdown.search')
          }
        />
      )}
      <MenuContext.Provider value={menuContext}>
        <div ref={contentRef}>{children}</div>
      </MenuContext.Provider>
    </MenuPanel>
  );
}
