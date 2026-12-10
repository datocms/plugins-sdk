import React from 'react';
import { UI } from '../../icons/index';
import Button, { useButtonSize } from '../actions/Button';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useTranslation } from '../i18n';

export type CopyButtonProps = {
  /** The text that the click copies. */
  value: string | null | undefined;
};

// Use CopyButton in the corner of a box (CodeSnippet), at the end of a
// field (CopyableValue) or in a toolbar. See the "Copyable values" docs page
// (stories/Content/CopyableValues/CopyableValues.mdx).
function CopyButton({ value }: CopyButtonProps) {
  const { t } = useTranslation();
  const { copied, copy } = useCopyToClipboard(value);
  // Out of a toolbar the place gives "small", but the button next to a value
  // is "micro". In a toolbar, the button has the size of the other buttons.
  const placeSize = useButtonSize();

  return (
    <Button
      tone="ghost"
      size={placeSize === 'small' ? 'micro' : placeSize}
      iconOnly
      icon={copied ? UI.CheckIcon : UI.CopyIcon}
      label={copied ? t('clipboard.copied') : t('clipboard.copy')}
      onClick={copy}
    />
  );
}

export default React.memo(CopyButton);
