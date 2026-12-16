import React, { type ReactNode, useState } from 'react';
import { Dropdown } from '../../actions/Dropdown';
import { DropdownTriggerBaseProps } from '../../actions/Dropdown/triggers/types';
import { type TextMessage } from '../../Message';
import {
  handlePointerLeaveList,
  handlePointerMoveList,
  MARGIN_BOUNDARY_ATTRIBUTE,
  MARGIN_OBSTACLE_ATTRIBUTE,
} from '../../utils/pointerNearGap';
import { Bar, GapFrame, type InsertGapBaseProps } from './parts';

/**
 * The props of the element of a list with gaps: give them to the element
 * that holds the items (`<div {...insertGapListProps}>`). The gaps of the
 * list then show their button when the pointer is near them.
 *
 * When the list has free space on its right, the gap nearest to the pointer
 * shows its label next to the "+", in that margin. The gaps of the nested
 * lists then move to the column of the outermost list. When the margin is
 * too narrow for the label, each gap shows only its "+", in the gutter of
 * its own list.
 */
export const insertGapListProps = {
  // See LIST_SELECTOR in pointerNearGap
  'data-gap-list': '',
  onPointerMove: handlePointerMoveList,
  onPointerLeave: handlePointerLeaveList,
};

/**
 * The props of an element that draws a frame around the lists in it: the
 * free margin of those lists ends at its right edge. A list in it shows its
 * labels only when they fit on the left of that edge.
 */
export const insertGapMarginBoundaryProps = {
  [MARGIN_BOUNDARY_ATTRIBUTE]: '',
};

/**
 * The props of an element that is in the margin on the right of a list, for
 * example a note at the side of the list. A gap whose label covers the
 * element shows only its "+", in the gutter of its own list. The other gaps
 * show their label.
 */
export const insertGapMarginObstacleProps = {
  [MARGIN_OBSTACLE_ATTRIBUTE]: '',
};

/** A gap that adds the item at once, when there is no choice to make. */
export type InsertGapActionProps = InsertGapBaseProps & {
  /** Runs on a click on the gap. */
  onTrigger: () => void;
  children?: never;
  menuMinWidth?: never;
};

/** A gap that opens a menu, when the user has a choice to make. */
export type InsertGapMenuProps = InsertGapBaseProps & {
  onTrigger?: never;
  /** The options of the menu that a click on the gap opens. */
  children: ReactNode;
  /**
   * The minimum width of the menu, in pixels. Give the width of the menu
   * that adds the same items in another place, so the two menus look the
   * same.
   */
  menuMinWidth?: number;
};

export type InsertGapProps = InsertGapActionProps | InsertGapMenuProps;

type BarMenuTriggerProps = DropdownTriggerBaseProps & {
  label: TextMessage;
  onOpen: (event: React.SyntheticEvent) => void;
};

const BarMenuTrigger = ({
  label,
  onTrigger,
  onOpen,
  open,
}: BarMenuTriggerProps) => (
  <Bar
    label={label}
    onTrigger={(event) => {
      if (!open) {
        onOpen(event);
      }

      onTrigger(event);
    }}
    open={open}
  />
);

// The distance between the left end of the bar and a click on the line. It
// is null for a click on the "+" or on the label, and for a click from the
// keyboard, which has no pointer ("detail" is 0).
function clickOnLine({ nativeEvent, currentTarget }: React.SyntheticEvent) {
  if (
    !(nativeEvent instanceof MouseEvent) ||
    nativeEvent.detail === 0 ||
    !(nativeEvent.target instanceof Element) ||
    nativeEvent.target.closest('.InsertGap__plus, .InsertGap__label')
  ) {
    return null;
  }

  return nativeEvent.clientX - currentTarget.getBoundingClientRect().left;
}

type MenuGapProps = Omit<InsertGapMenuProps, 'onTrigger'>;

// The gap can be much wider than the menu. The menu opens under the click,
// or under the "+" when the click is not on the line.
const MenuGap = ({ position, label, children, menuMinWidth }: MenuGapProps) => {
  const [anchorLeft, setAnchorLeft] = useState<number | null>(null);

  return (
    <GapFrame
      position={position}
      style={
        anchorLeft === null
          ? undefined
          : ({
              '--Dropdown-anchor-left': `${anchorLeft}px`,
            } as React.CSSProperties)
      }
    >
      <Dropdown
        triggerComponent={BarMenuTrigger}
        label={label}
        onOpen={(event: React.SyntheticEvent) =>
          setAnchorLeft(clickOnLine(event))
        }
      >
        <Dropdown.Menu
          placement={anchorLeft === null ? 'bottom-end' : 'bottom-start'}
          minWidth={menuMinWidth}
        >
          {children}
        </Dropdown.Menu>
      </Dropdown>
    </GapFrame>
  );
};

// The CSS shows the small button, the line and the label in the margin only
// when the pointer is near the gap (see pointerNearGap). The gap never
// changes its height (see _InsertGap.css).
const InsertGap = ({
  position,
  label,
  onTrigger,
  children,
  menuMinWidth,
}: InsertGapProps) =>
  onTrigger ? (
    <GapFrame position={position}>
      <Bar label={label} onTrigger={onTrigger} />
    </GapFrame>
  ) : (
    <MenuGap position={position} label={label} menuMinWidth={menuMinWidth}>
      {children}
    </MenuGap>
  );

export default React.memo(InsertGap);
