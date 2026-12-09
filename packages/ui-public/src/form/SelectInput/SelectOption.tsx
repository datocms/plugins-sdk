import classNames from 'classnames';
import React from 'react';
import { GroupBase, OptionProps } from 'react-select';
import { Dropdown } from '../../actions/Dropdown';
import { BaseSelectOption } from './';

// An option is an item of the Dropdown menus. In a single selection, the
// chosen value is "active": the gutter at the left of the option shows a
// check. react-select gives the option the role "option", and an option
// cannot hold a control: the label is a text, and the row takes the click.
function SelectOption<O extends BaseSelectOption, G extends GroupBase<O>>({
  children,
  innerRef,
  innerProps,
  isDisabled,
  isFocused,
  isSelected,
  isMulti,
}: OptionProps<O, boolean, G>) {
  return (
    <Dropdown.MenuItem
      {...(innerProps as React.HTMLAttributes<HTMLDivElement>)}
      ref={innerRef}
      aria-disabled={isDisabled}
      className={classNames('SelectInput__option', isDisabled && 'is-disabled')}
      // react-select does not give the input that focused the option. The
      // option has no preview, so the source changes nothing else.
      highlighted={isFocused ? 'keyboard' : undefined}
      active={isMulti ? undefined : isSelected}
      clickable
      staticLabel
    >
      {children}
    </Dropdown.MenuItem>
  );
}

export default React.memo(SelectOption) as typeof SelectOption;
