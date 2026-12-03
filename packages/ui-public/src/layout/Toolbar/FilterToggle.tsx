import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Generic } from '../../../icons/index';
import {
  type Action,
  LIST_ACTION_GROUP,
  useRegisterActions,
} from '../../actions/Actions/registry';
import { useTranslation } from '../../i18n';
import { usePaneAriaLabel } from '../Pane/PaneAriaLabel';
import { useCollectionRegion, usePaneRegion } from '../Pane/PaneRegion';
import Button from './Button';

export type FilterToggleProps = {
  /** The filter is open ("open" of useFilterToolbar) */
  pressed: boolean;
  /** Opens or closes the filter ("onToggle" of useFilterToolbar) */
  onClick: () => void;
  /**
   * Opens the filter ("onOpen" of useFilterToolbar). `F` runs it while
   * the pointer or the focus is in the Pane, and the tooltip shows the key.
   */
  onOpen?: () => void;
};

const FILTER_LIST_ACTION_ID = 'list.filter';

const FILTER_FIELD = 'input, textarea, select';

/**
 * Registers `F`, the key that opens the filter of the list and moves the
 * focus to its first field, while the pointer or the focus is in the Pane
 * of the list. When the list is at the side of a split, the key is on in
 * all the split. Out of a Pane, the key is on for the page. `undefined`
 * registers nothing.
 *
 * `Toolbar.FilterToggle` calls it with its `onOpen`. Call it only for a
 * list that shows its filter without the toggle, and give `undefined`
 * while the toggle shows: the toggle registers the key itself. Call it in
 * a component inside the Pane (in its header), not in the component that
 * renders the Pane: out of a Pane, the key does not find the filter.
 */
export function useFilterAction(open: (() => void) | undefined) {
  const pane = usePaneRegion();
  const collection = useCollectionRegion();

  const actions = useMemo((): Action[] => {
    if (!open) return [];

    const run = () => {
      open();
      // A filter that opens takes the focus itself. An open filter does not,
      // thus the key moves the focus to its first field.
      requestAnimationFrame(() => {
        const header = pane?.current?.querySelector('.Pane__header');
        // The title bar can also hold a field: the toolbar of a filter form
        // comes first, when there is one
        const filter = header?.querySelector('.Toolbar--fields') ?? header;
        const active = document.activeElement;
        if (active?.matches(FILTER_FIELD) && filter?.contains(active)) return;
        filter?.querySelector<HTMLElement>(FILTER_FIELD)?.focus();
      });
    };

    return [
      {
        id: FILTER_LIST_ACTION_ID,
        name: { id: 'hotkeys.filterList' },
        icon: Generic.SearchIcon,
        group: LIST_ACTION_GROUP,
        // `/` is the key of the search of the app, not of the filter of a list
        shortcut: { key: 'f' },
        // A command palette lists it only in a search: before a search, the
        // actions on the content of the page come first
        palette: 'searchOnly',
        run,
      },
    ];
  }, [open, pane]);

  useRegisterActions(collection ?? pane, actions);
}

/**
 * The magnifier that opens the filter of a list. Put the toggle at the
 * right end of the title bar, immediately before the button of the title
 * bar when there is one. Use the toggle with useFilterToolbar.
 */
function FilterToggle({ pressed, onClick, onOpen }: FilterToggleProps) {
  const { t } = useTranslation();
  const paneAriaLabel = usePaneAriaLabel();
  useFilterAction(onOpen);

  return (
    <Button
      label={
        paneAriaLabel
          ? t('a11y.filterToggle', { name: paneAriaLabel })
          : t('hotkeys.filterList')
      }
      icon={Generic.SearchIcon}
      iconOnly={true}
      tooltip={onOpen ? { action: FILTER_LIST_ACTION_ID } : undefined}
      pressed={pressed}
      onClick={onClick}
    />
  );
}

export default React.memo(FilterToggle);

type UseFilterToolbarOptions = {
  // The list has a filter with a value
  isFiltering: boolean;
  // Removes all the values of the filter. It runs when the user closes the
  // toolbar of a filtered list. It can return a function that puts the
  // filter back as it was before the clear: the next open of the toolbar
  // runs it. Read the current state of the list in that function, not the
  // state at the time of the clear, because the user can change the list
  // while the toolbar is closed.
  // biome-ignore lint/suspicious/noConfusingVoidType: a callback that returns nothing (`() => void`) must fit
  onClear: () => (() => void) | void;
  // Runs each time the user closes the toolbar, also when the filter has no
  // value (for example, to discard a draft that the list did not apply)
  onClose?: () => void;
  // The toolbar is open before the user opens it (for example, in a picker,
  // where the search is the primary task). The open does not move the focus.
  defaultOpen?: boolean;
};

// The toolbar is open when the user opens it, or when the filter has a value.
// Thus a filtered list always shows its filter. When the user closes the
// toolbar of a filtered list, the filter clears, and the next open puts it
// back. The hook keeps the filter only while the list is mounted.
export function useFilterToolbar({
  isFiltering,
  onClear,
  onClose,
  defaultOpen = false,
}: UseFilterToolbarOptions) {
  const [openByUser, setOpenByUser] = useState(defaultOpen);
  // The user opened the toolbar with a click, thus the filter gets the focus
  const [autoFocus, setAutoFocus] = useState(false);
  // The filter clears a moment after the user closes the toolbar. Until
  // then, the value of the filter must not show the toolbar again.
  const [isClosing, setClosing] = useState(false);
  // Puts back the filter that the last close cleared
  const restoreRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!isFiltering) {
      setClosing(false);
      return;
    }
    // A filter that comes while the toolbar is closed (for example, a saved
    // filter) is newer than the cleared one, thus the open must not
    // replace it
    restoreRef.current = null;
  }, [isFiltering]);

  const open = openByUser || (isFiltering && !isClosing);

  const handleOpen = useCallback(() => {
    setOpenByUser(true);
    setAutoFocus(true);

    const restore = restoreRef.current;
    restoreRef.current = null;
    if (restore && !isFiltering) restore();
  }, [isFiltering]);

  const handleClose = useCallback(() => {
    setOpenByUser(false);
    setAutoFocus(false);
    onClose?.();

    // Without a value there is nothing to clear, and a change of the
    // filter moves the list back to its first page
    if (isFiltering) {
      setClosing(true);
      restoreRef.current = onClear() || null;
    }
  }, [isFiltering, onClear, onClose]);

  return {
    open,
    onOpen: handleOpen,
    onClose: handleClose,
    onToggle: open ? handleClose : handleOpen,
    autoFocus,
  };
}
