import classNames from 'classnames';
import React, {
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Generic } from '../../../icons/index';
import DropdownContext from '../../actions/Dropdown/DropdownContext';
import { useTranslation } from '../../i18n';
import { type TextMessage } from '../../Message';
import Tooltip from '../../overlays/Tooltip';
import RawButton from '../../semantic/RawButton';
import {
  GAP_SELECTOR,
  LABEL_FITS_ATTRIBUTE,
  watchEndGap,
} from '../../utils/pointerNearGap';

// The pieces that `InsertGap` and its picture at rest (`Static.tsx`) render

export type InsertGapBaseProps = {
  /**
   * Where the gap is, in relation to the item that renders it: `before` is
   * above the item, `after` is below it.
   */
  position: 'before' | 'after';
  /**
   * What a click on the gap does. For example "Add a block". It is the
   * accessible name of the gap and the tooltip text of the small button. In
   * a list with free space on its right, it also shows next to the small
   * button.
   */
  label: TextMessage;
};

export type BarProps = {
  label: TextMessage;
  onTrigger: (event: React.SyntheticEvent) => void;
  open?: boolean;
};

// The script of the list writes on the gap if the margin has space for the
// label (see pointerNearGap). It changes the DOM directly, thus the bar
// watches the attribute to know it.
function useLabelInMargin() {
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const [labelInMargin, setLabelInMargin] = useState(false);

  useEffect(() => {
    const gap = labelRef.current?.closest(GAP_SELECTOR);

    if (!gap) {
      return undefined;
    }

    const read = () => setLabelInMargin(gap.hasAttribute(LABEL_FITS_ATTRIBUTE));
    const observer = new MutationObserver(read);

    read();
    observer.observe(gap, {
      attributes: true,
      attributeFilter: [LABEL_FITS_ATTRIBUTE],
    });

    return () => observer.disconnect();
  }, []);

  return { labelRef, labelInMargin };
}

// The small button, its label and the line in the gap are only pictures: the
// bar is the button.
export const Bar = ({ label, onTrigger, open }: BarProps) => {
  // Out of a dropdown, "open" is not set. Then the bar is a plain button.
  const { triggerId, menuId } = useContext(DropdownContext);
  const { tm } = useTranslation();
  const labelText = tm(label);
  const { labelRef, labelInMargin } = useLabelInMargin();

  // The bar acts on "click", thus Enter and Space already open the menu
  const bar = (
    <RawButton
      className="InsertGap__bar"
      ariaLabel={labelText}
      onClick={onTrigger}
      {...(open === undefined
        ? undefined
        : {
            id: triggerId,
            haspopup: 'menu' as const,
            expandable: { open, controls: menuId },
          })}
    >
      {/* The label is also the name of the bar. Thus a screen reader does
        not read it two times. */}
      <span className="InsertGap__label-area">
        <span ref={labelRef} className="InsertGap__label" aria-hidden="true">
          {labelText}
        </span>
      </span>
      <span className="InsertGap__plus">
        <Generic.AddIcon />
      </span>
      <span className="InsertGap__line" />
    </RawButton>
  );

  // The tooltip opens on all the bar, also on the line. It is at the
  // right, next to the small button, so it does not cover the items. It has
  // the text of the label, thus it does not open when the label shows.
  return (
    <Tooltip placement="right" label={!labelInMargin && labelText}>
      {bar}
    </Tooltip>
  );
};

type GapFrameProps = Pick<InsertGapBaseProps, 'position'> & {
  style?: React.CSSProperties;
  children: ReactNode;
};

export const GapFrame = ({ position, style, children }: GapFrameProps) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(
    () =>
      position === 'after' && ref.current
        ? watchEndGap(ref.current)
        : undefined,
    [position],
  );

  return (
    <div
      ref={ref}
      className={classNames('InsertGap', `InsertGap--${position}`)}
      style={style}
      // See GAP_ATTRIBUTE in pointerNearGap. The bar finds the gap with it.
      data-gap={position}
    >
      {children}
    </div>
  );
};
