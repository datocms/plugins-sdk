import React, { type ReactNode } from 'react';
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
 * When the list has free space on its left, the gap nearest to the pointer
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
 * free margin of those lists ends at its left edge. A list in it shows its
 * labels only when they fit on the right of that edge.
 */
export const insertGapMarginBoundaryProps = {
  [MARGIN_BOUNDARY_ATTRIBUTE]: '',
};

/**
 * The props of an element that is in the margin on the left of a list, for
 * example a title at the side of the list. A gap whose label covers the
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

const BarMenuTrigger = ({
  label,
  onTrigger,
  open,
}: DropdownTriggerBaseProps & { label: TextMessage }) => (
  <Bar label={label} onTrigger={onTrigger} open={open} />
);

// The CSS shows the small button, the line and the label in the margin only
// when the pointer is near the gap (see pointerNearGap). The gap never
// changes its height (see _InsertGap.css).
const InsertGap = ({
  position,
  label,
  onTrigger,
  children,
  menuMinWidth,
}: InsertGapProps) => (
  <GapFrame position={position}>
    {onTrigger ? (
      <Bar label={label} onTrigger={onTrigger} />
    ) : (
      <Dropdown triggerComponent={BarMenuTrigger} label={label}>
        <Dropdown.Menu placement="bottom-start" minWidth={menuMinWidth}>
          {children}
        </Dropdown.Menu>
      </Dropdown>
    )}
  </GapFrame>
);

export default React.memo(InsertGap);
