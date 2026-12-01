import React from 'react';
import { useDateSettings } from '../../../content/DateSettings';
import SmartDate from '../../../content/SmartDate';
import Tooltip from '../../../overlays/Tooltip';
import { formatFullDateTime } from '../../../utils/formatDate';

export type TimeCellProps = {
  /** The date, as an ISO 8601 string */
  value: string;
};

/** A date as a relative time. A tooltip shows the full date and time. */
function TimeCell({ value }: TimeCellProps) {
  const settings = useDateSettings();

  return (
    <Tooltip label={formatFullDateTime(value, settings)}>
      <span className="TimeCell">
        <SmartDate value={value} />
      </span>
    </Tooltip>
  );
}

export default React.memo(TimeCell);
