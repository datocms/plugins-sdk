import React, { type MouseEvent, type SyntheticEvent } from 'react';
import DropdownTriggerButton from '../../actions/Dropdown/triggers/DropdownTriggerButton';
import { useTranslation } from '../../i18n';
import type { Message, TextMessage } from '../../Message';
import { MenuChevron } from '../../navigation/Chevron';
import Tooltip from '../../overlays/Tooltip';
import RawButton from '../../semantic/RawButton';
import type { SvgIcon } from '../../utils/types';

export type InfoListValueProps = {
  /** The value, for example the file name of an asset */
  label: Message;
};

export type InfoListValueTriggerProps = {
  /** The value, for example the collection of an asset */
  label: Message;
  /** The menu is open. Dropdown gives it. */
  open: boolean;
  /** Opens or closes the menu. Dropdown gives it. */
  onTrigger: (event: SyntheticEvent) => void;
};

export type InfoListValueButtonProps = {
  /** The value, for example the name of a plan */
  label: Message;
  /** The icon after the value. It says what the click does. */
  icon: SvgIcon;
  /**
   * What the click does, for example "Details of the plan". It shows in a
   * tooltip on hover and on keyboard focus.
   */
  tooltip: TextMessage;
  onClick: (event: MouseEvent<HTMLButtonElement>) => unknown;
};

/**
 * A value in a row of an InfoList, that the user cannot change. It has the
 * same look as `InfoList.Value.Trigger`, so the values of the rows align.
 */
function Value({ label }: InfoListValueProps) {
  const { tc } = useTranslation();

  return (
    <div className="InfoList__value">
      <span className="InfoList__value__label">{tc(label)}</span>
    </div>
  );
}

/**
 * A value in a row of an InfoList that opens a menu or a small form: the
 * trigger of a Dropdown. Give it to `triggerComponent` of `Dropdown`.
 */
function ValueTrigger({ label, open, onTrigger }: InfoListValueTriggerProps) {
  const { tc } = useTranslation();

  return (
    <DropdownTriggerButton
      open={open}
      onTrigger={onTrigger}
      className="InfoList__value is-editable button--ghost-inline"
    >
      <span className="InfoList__value__label">{tc(label)}</span>
      <MenuChevron />
    </DropdownTriggerButton>
  );
}

/**
 * A value in a row of an InfoList that a click opens, for example the
 * details of a plan. It is not for a value that the user changes: that is
 * `InfoList.Value.Trigger`.
 */
function ValueButton({
  label,
  icon: Icon,
  tooltip,
  onClick,
}: InfoListValueButtonProps) {
  const { tc, tm } = useTranslation();

  return (
    <Tooltip label={tm(tooltip)}>
      <RawButton
        className="InfoList__value is-editable button--ghost-inline"
        onClick={onClick}
      >
        <span className="InfoList__value__label">{tc(label)}</span>
        <Icon />
      </RawButton>
    </Tooltip>
  );
}

export default Object.assign(React.memo(Value), {
  Trigger: React.memo(ValueTrigger),
  Button: React.memo(ValueButton),
});
