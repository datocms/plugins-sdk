import {
  autoUpdate,
  safePolygon,
  useFloating,
  useHover,
  useInteractions,
} from '@floating-ui/react';
import classNames from 'classnames';
import React, {
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import NewZIndex from '../../overlays/NewZIndex';
import Portal from '../../overlays/Portal';
import DropdownContext from './DropdownContext';
import Menu from './Menu';
import MenuContent from './MenuContent';
import MenuContext from './MenuContext';
import { useIsMenuSheet } from './MenuSheet';
import { menuMiddleware } from './menuMiddleware';
import Option from './Option';
import { placementStyle } from './placementStyle';

const SUBMENU_PLACEMENT = 'right-start';

export type SubmenuProps = {
  /** The label of the option that opens the submenu */
  triggerContent: ReactNode;
  /** The icon of the option that opens the submenu */
  triggerIcon?: ReactNode;
  /** The options of the submenu */
  children: ReactNode;
  /** The option cannot open the submenu */
  disabled?: boolean;
};

/**
 * An option that opens a second menu at its side, on hover, with a click or
 * with the keyboard (Arrow Right, Enter or Space). On a small screen, a tap
 * opens the second menu.
 */
export default function Submenu({
  children,
  triggerContent,
  triggerIcon,
  disabled = false,
}: SubmenuProps) {
  const isMobile = useIsMenuSheet();
  const [isOpenOnMobile, setIsOpenOnMobile] = useState(false);
  const [openedBy, setOpenedBy] = useState<'key' | 'pointer' | null>(null);
  const isOpen = openedBy !== null;
  const { isClosing } = useContext(DropdownContext);
  // The menu of the option
  const { focusMenu, highlightStore, setHighlighted } = useContext(MenuContext);
  const optionRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    // The focus would go to the page when the submenu goes away, and the keys
    // would then have no effect on the menu
    if (floatingRef.current?.contains(document.activeElement)) {
      focusMenu();
    }

    setOpenedBy(null);
  }, [focusMenu]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        setOpenedBy((current) => current ?? 'pointer');
      } else {
        close();
      }
    },
    [close],
  );

  const handlePick = useCallback((event: React.SyntheticEvent) => {
    if (event.type === 'keydown') {
      setOpenedBy('key');
    } else {
      setOpenedBy((current) => current ?? 'pointer');
    }
  }, []);

  const handleBack = useCallback(() => {
    close();

    if (optionRef.current) {
      setHighlighted({ id: optionRef.current.id, source: 'keyboard' });
    }
  }, [close, setHighlighted]);

  // "useHover" closes the submenu when the pointer leaves it or its option.
  // When a key opened the submenu, the pointer can be on another option: the
  // submenu closes when that option gets the highlight.
  useEffect(() => {
    if (openedBy !== 'key') {
      return;
    }

    return highlightStore.subscribe(() => {
      const highlighted = highlightStore.get();

      if (highlighted && highlighted.id !== optionRef.current?.id) {
        close();
      }
    });
  }, [openedBy, highlightStore, close]);

  const {
    refs,
    floatingStyles,
    context,
    placement: finalPlacement,
    isPositioned,
  } = useFloating({
    open: isOpen,
    onOpenChange: handleOpenChange,
    placement: SUBMENU_PLACEMENT,
    whileElementsMounted: autoUpdate,
    // The submenu touches the trigger option, so it covers the padding and
    // the border of the parent menu. It goes up by the same 5px, so its
    // first option is at the same level as the trigger option.
    middleware: menuMiddleware(SUBMENU_PLACEMENT, {
      mainAxis: 0,
      crossAxis: -5,
    }),
  });

  const { setFloating: setFloatingRef } = refs;
  const setFloating = useCallback(
    (element: HTMLElement | null) => {
      floatingRef.current = element;
      setFloatingRef(element);
    },
    [setFloatingRef],
  );

  const hover = useHover(context, {
    enabled: !isMobile && !disabled,
    delay: { open: 100 },
    handleClose: safePolygon({
      requireIntent: false,
      blockPointerEvents: true,
      buffer: 5,
    }),
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([hover]);

  const { style: placementVars, ...placementAttributes } =
    placementStyle(finalPlacement);

  return (
    <div style={{ position: 'relative' }}>
      <div ref={refs.setReference} {...getReferenceProps()}>
        <Option
          ref={optionRef}
          closeMenuOnClick={false}
          disabled={disabled}
          icon={triggerIcon}
          submenu={{ open: isMobile ? isOpenOnMobile : isOpen }}
          {...(isMobile
            ? { onPick: () => setIsOpenOnMobile(true) }
            : { onPick: handlePick, forceHover: isOpen })}
        >
          {triggerContent}
        </Option>
      </div>

      {!isMobile && isOpen && !disabled && (
        <Portal>
          <NewZIndex>
            {(zIndex) => (
              <div
                ref={setFloating}
                className={classNames(
                  'Dropdown__menu-container',
                  isClosing && 'is-closing',
                )}
                style={{ ...floatingStyles, ...placementVars, zIndex }}
                {...placementAttributes}
                {...getFloatingProps()}
              >
                <MenuContent
                  isPositioned={isPositioned}
                  submenu={{
                    optionId: optionRef.current?.id,
                    openedByKey: openedBy === 'key',
                    onBack: handleBack,
                  }}
                >
                  {children}
                </MenuContent>
              </div>
            )}
          </NewZIndex>
        </Portal>
      )}

      {isMobile && isOpenOnMobile && !disabled && (
        <Menu placement="right-start" offset={{ mainAxis: 0, crossAxis: -5 }}>
          {children}
        </Menu>
      )}
    </div>
  );
}
