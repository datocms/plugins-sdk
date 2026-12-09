import classNames from 'classnames';
import React from 'react';

/** How the backdrop covers the page: see `ModalProps` */
export type ModalBackdrop = 'blur' | 'dim';

type ModalLayerProps = {
  kind: 'dialog' | 'fullscreen';
  /** @default "blur" */
  backdrop?: ModalBackdrop;
  style?: React.CSSProperties;
  onMouseDown?: (event: React.MouseEvent<HTMLDivElement>) => void;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  /** The panel of the dialog */
  children: React.ReactNode;
};

/**
 * The layer of a dialog over the page, with its backdrop. `Modal`,
 * `FullscreenModal` and their pictures at rest (`Static.tsx`) render it.
 */
export default function ModalLayer({
  kind,
  backdrop = 'blur',
  style,
  onMouseDown,
  onClick,
  children,
}: ModalLayerProps) {
  return (
    <div
      className={`Modal Modal--${kind}`}
      style={style}
      onMouseDown={onMouseDown}
      onClick={onClick}
    >
      <div
        className={classNames('Modal__backdrop', {
          'Modal__backdrop--dim': backdrop === 'dim',
        })}
      />
      {children}
    </div>
  );
}
