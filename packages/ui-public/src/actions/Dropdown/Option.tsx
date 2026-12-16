import mergeRefs from '@react-hook/merged-ref';
import classNames from 'classnames';
import React, {
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Generic, Navigation } from '../../../icons/index';
import { InvalidCurrentVersionIcon } from '../../content/ValidityTriangles';
import { SortableItem } from '../../lists/dnd';
import { SearchRank, searchRank } from '../../utils/searchRank';
import { useAction, useRunAction } from '../Actions/registry';
import { Shortcut } from '../Actions/Shortcut';
import { type Disabled, DisabledReasonTooltip } from '../disabledReason';
import DropdownContext from './DropdownContext';
import MenuContext, { useOptionHighlightSource } from './MenuContext';
import { MenuItem, type MenuItemLink } from './MenuParts';
import { useIsMenuSheet } from './MenuSheet';

/**
 * The handler of a pick. When it returns a promise and the menu stays open
 * ("closeMenuOnClick" is false), a click out of the menu does not close it
 * until the promise ends.
 */
type PickHandler = (
  event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
) => unknown;

/** Runs "onPick" */
type PickAction = {
  /**
   * Runs when the user picks the option (click, tap or Enter). A wrapper
   * can give "undefined": the option then has no action.
   */
  onPick: PickHandler | undefined;
  to?: never;
  href?: never;
  newTab?: never;
  action?: never;
};

/**
 * Runs an action of the registry (`Actions`). The keys of the action
 * show at the end of the option. The option is disabled while the action
 * gives a reason, or when the action does not exist now.
 */
type RegistryAction = {
  /** The id of the action */
  action: string;
  onPick?: never;
  to?: never;
  href?: never;
  newTab?: never;
};

/**
 * A link to a page of DatoCMS. When the page is open, the option gets
 * aria-current="page".
 */
type LinkAction = {
  /** The page of DatoCMS that the option opens */
  to: string;
  /** Opens the page in a new tab */
  newTab?: boolean;
  onPick?: never;
  href?: never;
  action?: never;
};

/** A link to another site */
type ExternalLinkAction = {
  /** The URL that the option opens */
  href: string;
  /** Opens the page in a new tab (for example the docs) */
  newTab?: boolean;
  onPick?: never;
  to?: never;
  action?: never;
};

/**
 * No action: the option opens a submenu, or it has a checkbox or actions,
 * or it is disabled
 */
type NoAction = {
  onPick?: never;
  to?: never;
  href?: never;
  newTab?: never;
  action?: never;
};

/**
 * The action of an option: a pick handler, an action of the registry, a
 * page of DatoCMS, or another site. One option has one action.
 */
export type OptionAction =
  | PickAction
  | RegistryAction
  | LinkAction
  | ExternalLinkAction
  | NoAction;

/** The place of an option in a sortable Dropdown.Group */
export type OptionSortable = {
  /**
   * A name that stays the same when the option moves. It is "draggableId"
   * in the drop result.
   */
  id: string;
  /** The position of the option in its group */
  index: number;
};

/** The checkbox of an option */
export type OptionCheckbox = {
  /** The value of the checkbox */
  checked: boolean;
  /** Runs when the user changes the checkbox */
  onChange?: (newValue: boolean) => void;
};

/** The submenu of an option */
export type OptionSubmenu = {
  /** True when the submenu is open */
  open: boolean;
};

export type OptionProps = OptionAction & {
  /**
   * The value that is selected now, in a menu of choices: a check shows
   * before the option. Give "false" to the other options of the menu, so
   * that all the labels line up.
   */
  active?: boolean;
  /** Shows the hover look. Submenu uses it while its menu is open. */
  forceHover?: boolean;
  /**
   * Marks a destructive choice, for example a delete or a remove. The
   * option shows in red. Put it last, after a Dropdown.Separator.
   */
  alert?: boolean;
  /** Shows the triangle of an invalid value after the label */
  invalid?: boolean;
  /** The label of the option */
  children: React.ReactNode;
  /**
   * The user can drag the option to a new position. Give it to the
   * options of a Dropdown.Group with "onDragEnd".
   */
  sortable?: OptionSortable;
  /**
   * With a reason, the option is disabled and its tooltip says why. With
   * "interactive", the reason has links: it shows in a HoverCard.
   */
  disabled?: Disabled;
  /**
   * Give "false" when the menu must stay open after the pick (for example
   * to pick more values)
   * @default true
   */
  closeMenuOnClick?: boolean;
  /**
   * Shows a checkbox before the label, for a menu of many values. Without
   * an action, a pick of the option changes the checkbox, and the menu
   * stays open. Without "onChange", the checkbox is read-only.
   */
  checkbox?: OptionCheckbox;
  /**
   * The icon before the label. In a menu of actions, give an icon to all
   * the options. In a menu of choices, give no icons.
   */
  icon?: React.ReactNode;
  /**
   * More words that the search field of the menu finds, in addition to the
   * text of the option. For example, "markdown" finds a text field.
   */
  keywords?: string[];
  /**
   * Shows a chevron after the label, and a screen reader says if the
   * submenu is open. Dropdown.Submenu gives it.
   */
  submenu?: OptionSubmenu;
  /**
   * Icon buttons at the end of the option (Dropdown.OptionAction). With
   * actions, only the label is the target of the click.
   */
  actions?: React.ReactNode;
  /**
   * The preview card of the option, with more about it: for example an
   * `EntitySummary` with a description. The card opens on the right of the
   * menu (on the left when there is no space) after a short delay, while
   * the pointer or the arrow keys highlight the option. It closes when the
   * highlight moves. A screen reader reads the card as the description of
   * the option. A disabled option, a sortable option and a menu on a small
   * screen show no card.
   */
  preview?: ReactNode;
};

/**
 * The pick and the disabled state of an option that runs an action of the
 * registry. The root of the dropdown finds the action of the region of the
 * menu (see `find` of the registry).
 */
function useOptionAction(
  id: string | undefined,
  rootRef: React.RefObject<Element | null>,
) {
  const action = useAction(id, rootRef.current);
  const runAction = useRunAction();

  return useMemo(() => {
    if (id === undefined) return undefined;

    // An action that does not exist now disables the option, as a reason does
    const disabled: Disabled =
      action?.disabledReason !== undefined
        ? { reason: action.disabledReason }
        : action === undefined;

    return {
      onPick: () => runAction(id, { origin: rootRef.current }),
      disabled,
    };
  }, [id, action, runAction, rootRef]);
}

// The id is a key of the menu, not an attribute of the markup. React 17 has no
// `useId`, thus we make it with a counter.
let nextOptionId = 0;

const Option = React.forwardRef<HTMLDivElement, OptionProps>(
  (
    {
      onPick: onPickProp,
      action,
      to,
      href,
      newTab,
      active,
      forceHover,
      alert,
      invalid,
      children,
      sortable,
      disabled: disabledProp,
      closeMenuOnClick,
      checkbox,
      actions,
      icon,
      keywords,
      submenu,
      preview,
    },
    ref,
  ) => {
    const [id] = useState(() => `Dropdown__option-${++nextOptionId}`);
    const { closeMenu, setCloseOnClickOutside, rootRef, triggerId } =
      useContext(DropdownContext);
    const registryAction = useOptionAction(action, rootRef);
    const onPick: PickHandler | undefined = registryAction
      ? registryAction.onPick
      : onPickProp;
    const disabled = disabledProp || registryAction?.disabled;

    const { searchTerm, registerOption, setHighlighted } =
      useContext(MenuContext);
    const highlightSource = useOptionHighlightSource(id);
    const isMenuSheet = useIsMenuSheet();

    const contentRef = useRef<HTMLElement>(null);
    const [innerText, setInnerText] = useState<string>('');

    useEffect(() => {
      if (contentRef.current) {
        setInnerText(contentRef.current.innerText);
      }
    });

    const isDisabled = Boolean(disabled);
    const hasSubmenu = submenu !== undefined;

    const link = useMemo<MenuItemLink | undefined>(
      () =>
        // A disabled option is not a link: it cannot navigate.
        isDisabled
          ? undefined
          : to !== undefined
            ? { to, newTab }
            : href !== undefined
              ? { href, newTab }
              : undefined,
      [isDisabled, to, href, newTab],
    );

    const className = classNames(
      checkbox && 'has-checkbox',
      forceHover && 'is-hover',
      isDisabled && 'is-disabled',
      invalid && 'is-invalid',
      sortable && 'is-sortable',
      alert && 'is-dangerous',
    );
    const clickable = !actions && !checkbox;
    // Without an action, the option is the checkbox
    const isCheckboxItem = Boolean(checkbox) && !onPick && !link;

    // The pointer moves the highlight that the arrow keys move, so the menu
    // shows only one highlighted option
    const handleMouseMove = useCallback(() => {
      if (isDisabled || highlightSource !== null) {
        return;
      }

      setHighlighted({ id, source: 'pointer' });
    }, [id, isDisabled, highlightSource, setHighlighted]);

    const handleMouseLeave = useCallback(() => {
      if (highlightSource !== null) {
        setHighlighted(null);
      }
    }, [highlightSource, setHighlighted]);

    const handlePick = useCallback(
      async (e: React.SyntheticEvent) => {
        e.preventDefault();
        e.stopPropagation();

        // Enter on a link: the click of the link navigates and closes the
        // menu
        if (link) {
          contentRef.current?.click();
          return;
        }

        if (isDisabled) {
          return;
        }

        // Space changes the checkbox, Enter runs the action of the option
        if (checkbox && 'key' in e && e.key === ' ') {
          checkbox.onChange?.(!checkbox.checked);
          return;
        }

        if (!onPick) {
          checkbox?.onChange?.(!checkbox.checked);
          return;
        }

        const keepMenuOpen = closeMenuOnClick === false;

        if (!keepMenuOpen) {
          // A key picked the option: the focus goes back to the trigger before
          // the menu closes
          if (e.type === 'keydown' && triggerId) {
            document.getElementById(triggerId)?.focus();
          }

          closeMenu();
        }

        const result = onPick(e as React.MouseEvent<HTMLButtonElement>);

        if (keepMenuOpen && result instanceof Promise) {
          setCloseOnClickOutside(false);
          try {
            await result;
          } finally {
            setCloseOnClickOutside(true);
          }
        }
      },
      [
        link,
        onPick,
        checkbox,
        isDisabled,
        closeMenuOnClick,
        closeMenu,
        setCloseOnClickOutside,
        triggerId,
      ],
    );

    // The browser opens the link: a click with Cmd or with the middle button
    // opens it in a new tab
    const handleLinkClick = useCallback(() => {
      if (closeMenuOnClick ?? true) {
        closeMenu();
      }
    }, [closeMenuOnClick, closeMenu]);

    // A click on the padding of the option, out of the link, opens the link
    const handleRowClick = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        const content = contentRef.current;

        if (content && !content.contains(e.target as Node)) {
          content.click();
        }
      },
      [],
    );

    // The menu calls the last handler, so the option registers only once
    const handlePickRef = useRef(handlePick);
    handlePickRef.current = handlePick;

    useEffect(
      () =>
        registerOption(id, {
          pick: (event) => handlePickRef.current(event),
          hasSubmenu,
        }),
      [id, registerOption, hasSubmenu],
    );

    // Before the effect reads the text, the option shows and has no rank
    const rank = innerText
      ? searchRank(searchTerm, innerText, keywords)
      : undefined;

    if (rank === SearchRank.None) {
      return null;
    }

    const checkboxInput = checkbox && (
      <input
        type="checkbox"
        checked={checkbox.checked}
        disabled={isDisabled}
        readOnly={!checkbox.onChange}
        tabIndex={-1}
        aria-hidden={isCheckboxItem || undefined}
        onChange={(e) => checkbox.onChange?.(e.target.checked)}
      />
    );

    const after = (
      <>
        {action !== undefined && (
          // The keys are not part of the name of the option
          <span className="Dropdown__menu__option__shortcut" aria-hidden="true">
            <Shortcut action={action} />
          </span>
        )}
        {submenu && (
          <span className="Dropdown__menu__option__chevron">
            <Navigation.ChevronRightIcon />
          </span>
        )}
        {invalid && (
          <InvalidCurrentVersionIcon className="Dropdown__menu__option__validity_icon" />
        )}
        {actions && (
          <div className="Dropdown__menu__option__icons">{actions}</div>
        )}
      </>
    );

    const contentProps = link
      ? { onClick: handleLinkClick }
      : clickable
        ? undefined
        : { onMouseDown: handlePick, onTouchStart: handlePick };

    const rowProps = link
      ? { onClick: handleRowClick }
      : clickable
        ? { onMouseDown: handlePick, onTouchStart: handlePick }
        : {};

    // The sheet of a small screen has no room on its sides for the card. A
    // disabled option shows its reason in the card position, and the
    // pointer and the arrow keys do not highlight it.
    const hasPreview = Boolean(
      preview && !sortable && !isDisabled && !isMenuSheet,
    );

    const itemProps = {
      active,
      clickable,
      icon,
      role: isCheckboxItem ? 'menuitemcheckbox' : 'menuitem',
      'aria-checked': isCheckboxItem ? checkbox?.checked : undefined,
      'aria-disabled': isDisabled || undefined,
      'aria-haspopup': submenu && ('menu' as const),
      'aria-expanded': submenu?.open,
      searchRank: searchTerm ? rank : undefined,
      highlighted: highlightSource ?? undefined,
      id,
      contentRef,
      contentProps,
      link,
    };

    const option = sortable ? (
      <SortableItem id={sortable.id} index={sortable.index}>
        {({ ref: sortableRef, isDragging, dropIndicator }) => (
          <MenuItem
            className={classNames(className, isDragging && 'is-dragging')}
            {...itemProps}
            ref={mergeRefs(sortableRef, ref)}
            before={
              <>
                <Generic.DragGripIcon />
                {checkboxInput}
              </>
            }
            after={
              <>
                {after}
                {dropIndicator}
              </>
            }
          >
            {children}
          </MenuItem>
        )}
      </SortableItem>
    ) : (
      <MenuItem
        className={className}
        {...itemProps}
        ref={ref}
        preview={hasPreview ? preview : undefined}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        {...rowProps}
        before={checkboxInput}
        after={after}
      >
        {children}
      </MenuItem>
    );

    if (hasPreview) {
      return option;
    }

    return (
      <DisabledReasonTooltip disabled={disabled}>
        {option}
      </DisabledReasonTooltip>
    );
  },
);

export default Option;
