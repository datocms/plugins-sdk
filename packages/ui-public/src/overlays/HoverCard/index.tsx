import {
  autoUpdate,
  type OffsetOptions,
  type Placement,
  safePolygon,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useId,
  useInteractions,
} from '@floating-ui/react';
import React, {
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { cloneTrigger, type FloatingTrigger } from '../floatingTrigger';
import { useHoverDelay } from '../HoverDelayGroup';
import NewZIndex from '../NewZIndex';
import { floatingMiddleware } from '../Popover';
import Portal from '../Portal';
import HoverCardSurface from './Surface';

// The pointer must stay on the trigger for this time before the card opens.
// Thus the card does not open while the pointer only moves over a list, or
// to an open card. In a HoverDelayGroup, the card before it closes.
const HOVER_CARD_DELAY = { open: 300, close: 100 };

export type HoverCardProps = {
  /**
   * The element that opens the card. It must take a ref: an HTML element, or
   * a component with `React.forwardRef`. Put a component without a ref in a
   * `<span>`.
   */
  children: FloatingTrigger;
  /**
   * The content of the card: a preview, an image, a table, links. HoverCard
   * draws the surface. Put text in a `HoverCard.Body`
   * to get the inset. With no value, there is no card.
   */
  content: ReactNode;
  /**
   * The side of the trigger where the card opens. It moves to the other side
   * when there is no space.
   * @default "top"
   */
  placement?: Placement;
  /**
   * The space between the trigger and the card, in pixels.
   * @default { mainAxis: 16 }
   */
  offset?: OffsetOptions;
  /**
   * The trigger is highlighted in a list that keeps the focus in another
   * element, for example the option of a menu that the arrow keys
   * highlight. While it is true, the card opens after the same delay as on
   * hover. When it becomes false, the card closes, unless the pointer is on
   * the trigger: then the card closes as on hover, so the pointer can move
   * into it. The hover and the focus of the trigger also open the card.
   */
  highlighted?: boolean;
};

/**
 * Opens the card while `highlighted` is true, after the open delay, and
 * closes it when `highlighted` becomes false. A card that the hover or the
 * focus opened stays open while `highlighted` stays false. Call
 * `releaseToHover` when the pointer enters the trigger: the hover then
 * closes the card, so the pointer can move into it.
 */
function useOpenWhileHighlighted(
  highlighted: boolean | undefined,
  enabled: boolean,
  setIsOpen: (open: boolean) => void,
) {
  const openedByHighlightRef = useRef(false);

  const releaseToHover = useCallback(() => {
    openedByHighlightRef.current = false;
  }, []);

  useEffect(() => {
    if (!enabled) return;

    if (highlighted) {
      openedByHighlightRef.current = true;
      const timeout = window.setTimeout(
        () => setIsOpen(true),
        HOVER_CARD_DELAY.open,
      );

      return () => window.clearTimeout(timeout);
    }

    if (openedByHighlightRef.current) {
      openedByHighlightRef.current = false;
      setIsOpen(false);
    }
  }, [highlighted, enabled, setIsOpen]);

  return releaseToHover;
}

/**
 * Rich content about its trigger: a preview, an image, a table, links. It
 * opens on hover, on keyboard focus and while `highlighted` is true, and the
 * pointer can move into it.
 * While the card is open, it is the description of its trigger for a screen
 * reader. For a short text, use Tooltip.
 */
function HoverCard({
  children,
  content,
  placement = 'top',
  offset = { mainAxis: 16 },
  highlighted,
}: HoverCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const enabled = Boolean(content);
  const cardId = useId();

  const releaseToHover = useOpenWhileHighlighted(
    highlighted,
    enabled,
    setIsOpen,
  );

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen && enabled,
    onOpenChange: setIsOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: floatingMiddleware(offset),
  });

  const { delay } = useHoverDelay(context, {
    enabled,
    delay: HOVER_CARD_DELAY,
    instant: false,
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    // While the pointer moves from the trigger to the card, the card stays
    // open, also on a diagonal path.
    useHover(context, {
      enabled,
      delay,
      handleClose: safePolygon({ requireIntent: false, buffer: 5 }),
    }),
    useFocus(context, { enabled }),
    useDismiss(context, { enabled }),
  ]);

  return (
    <>
      {/* The trigger can keep its look while the pointer is in the card */}
      {cloneTrigger(
        children,
        refs.setReference,
        (props) =>
          getReferenceProps({
            ...props,
            onMouseEnter: (event) => {
              props.onMouseEnter?.(event);
              releaseToHover();
            },
          }),
        {
          'data-open': isOpen && enabled ? '' : undefined,
          'aria-describedby': describedBy(
            children.props['aria-describedby'],
            isOpen && enabled ? cardId : undefined,
          ),
        },
      )}
      {isOpen && enabled && (
        <Portal>
          <NewZIndex>
            {(zIndex) => (
              <HoverCardSurface
                id={cardId}
                ref={refs.setFloating}
                style={{ ...floatingStyles, zIndex }}
                {...getFloatingProps()}
              >
                {content}
              </HoverCardSurface>
            )}
          </NewZIndex>
        </Portal>
      )}
    </>
  );
}

// The ids of the descriptions of the trigger: its own, then the card
function describedBy(
  own: string | undefined,
  card: string | undefined,
): string | undefined {
  return [own, card].filter(Boolean).join(' ') || undefined;
}

export type HoverCardBodyProps = {
  /**
   * The text of the card: one sentence (it can contain links), or block
   * elements (`p`, an `InfoList`) with a gap between them. A
   * `HoverCard.Note` can follow the text.
   */
  children: ReactNode;
};

/** The inset and the text style of a card with text */
function HoverCardBody({ children }: HoverCardBodyProps) {
  return <div className="HoverCard__body">{children}</div>;
}

export type HoverCardNoteProps = {
  /** A quiet line under the text, for example how a value is counted */
  children: ReactNode;
};

/** A quiet line at the end of a HoverCard.Body */
function HoverCardNote({ children }: HoverCardNoteProps) {
  return <p className="HoverCard__note">{children}</p>;
}

export default Object.assign(HoverCard, {
  Body: HoverCardBody,
  Note: HoverCardNote,
});
