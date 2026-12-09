import React, { useContext, useRef, useState } from 'react';
import { ActionLayer } from '../../actions/Actions/registry';
import Button from '../../actions/Button';
import { useTranslation } from '../../i18n';
import { type Message, type TextMessage } from '../../Message';
import NewZIndex from '../NewZIndex';
import Portal from '../Portal';
import {
  closeAction,
  ModalCloseContext,
  useDialogLayer,
  useModalClose,
} from '../useModalClose';
import ModalLayer, { type ModalBackdrop } from './Layer';
import ModalPanel, { type ModalWidth } from './Panel';

export type { ModalBackdrop, ModalWidth };

/**
 * The click handlers of the layer: a click out of the panel closes the
 * dialog. The press must also start out of the panel. When the user selects
 * text in a field and releases the button out of the panel, the click goes
 * to the layer, and the dialog must stay open.
 *
 * We do not use `useClickOutside`, because it reads the DOM tree. A menu or
 * a dialog that opens from the panel is in another Portal: a click in it
 * would close this dialog.
 */
function useCloseOnBackdropClick(
  close: ((event: React.MouseEvent) => unknown) | null,
) {
  const pressStartedOutsideRef = useRef(false);

  if (!close) {
    return {};
  }

  return {
    onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => {
      pressStartedOutsideRef.current = event.target === event.currentTarget;
    },
    onClick: (event: React.MouseEvent<HTMLDivElement>) => {
      const startedOutside = pressStartedOutsideRef.current;
      pressStartedOutsideRef.current = false;

      if (startedOutside && event.target === event.currentTarget) {
        close(event);
      }
    },
  };
}

// React 17 has no `useId`, thus we make the ids of the titles with a counter.
let nextTitleId = 0;

/**
 * The name of the dialog for a screen reader: the title of its header, or an
 * `ariaLabel` when the dialog has no header.
 */
export type ModalName =
  | {
      /** The title in the header, for example `{ id: 'fieldset.edit' }` */
      title: Message;
      ariaLabel?: never;
    }
  | {
      /** The name of a dialog with no header, for a screen reader */
      ariaLabel: TextMessage;
      title?: never;
    };

export type ModalProps = ModalName & {
  /**
   * Closes the dialog. It runs when the user clicks the close button, clicks
   * the cancel button of the footer, clicks out of the panel, or presses
   * Escape. A dialog with no `onClose` has no close button and does not close.
   */
  onClose?: (() => void) | null;
  /** The content of the dialog. */
  children?: React.ReactNode;
  /**
   * Gives the content of the dialog no wrapper. Use it with `Modal.Body` and
   * `Modal.Footer`: they are the children, for example in a form.
   * @default false
   */
  freeContent?: boolean;
  /**
   * `false`: the dialog has no cross. Escape and a click out of the panel
   * still close it. For a dialog whose field keeps the focus, for example
   * the command palette.
   * @default true
   */
  closeButton?: boolean;
  /**
   * The maximum width: "s" (600px), "m" (700px), "l" (900px) or "xl"
   * (1010px). A number of pixels is only for a plugin that gives the width of
   * its dialog.
   * @default "s"
   */
  width?: ModalWidth | number;
  /**
   * How the backdrop covers the page. `"blur"` blurs and dims the page.
   * `"dim"` only dims it a little, so the user still reads the page. Use
   * it for a dialog that acts on the page under it, for example the
   * command palette.
   * @default "blur"
   */
  backdrop?: ModalBackdrop;
};

/**
 * A dialog over the page, with a header, a body and a footer. For a task
 * that needs all the screen, use FullscreenModal.
 */
const Modal = React.memo(function Modal({
  onClose,
  children,
  title,
  ariaLabel,
  freeContent = false,
  closeButton: showCloseButton = true,
  width,
  backdrop,
}: ModalProps) {
  const { tm } = useTranslation();
  const [titleId] = useState(() => `Modal__header-${++nextTitleId}`);

  const layer = useDialogLayer();
  const { didMount, dialogRef, locale, handleClose, contextValue } =
    useModalClose({
      onClose,
    });
  const clickOutside = useCloseOnBackdropClick(onClose ? handleClose : null);

  return (
    <ActionLayer
      kind="dialog"
      actions={onClose ? [closeAction(handleClose)] : undefined}
    >
      <Portal>
        <NewZIndex forcedValue={layer.zIndex}>
          {(zIndex) => (
            <ModalCloseContext.Provider value={contextValue}>
              <ModalLayer
                kind="dialog"
                backdrop={backdrop}
                style={{ zIndex }}
                {...clickOutside}
              >
                <ModalPanel
                  ref={dialogRef}
                  role="dialog"
                  aria-modal="true"
                  lang={locale}
                  aria-labelledby={title ? titleId : undefined}
                  aria-label={ariaLabel ? tm(ariaLabel) : undefined}
                  width={width}
                  title={title}
                  titleId={titleId}
                  closeButton={
                    onClose && showCloseButton
                      ? { onClick: handleClose }
                      : undefined
                  }
                  freeContent={freeContent}
                  showContent={didMount}
                >
                  {children}
                </ModalPanel>
              </ModalLayer>
            </ModalCloseContext.Provider>
          )}
        </NewZIndex>
      </Portal>
    </ActionLayer>
  );
});

export type ModalPartProps = {
  /** The content of the part. */
  children: React.ReactNode;
};

/**
 * For a dialog with `freeContent`. Use it with Modal.Footer:
 *
 *   <Modal title="…" freeContent onClose={onClose}>
 *     <form …>
 *       <Modal.Body>…fields…</Modal.Body>
 *       <Modal.Footer><Button tone="primary" submit … /></Modal.Footer>
 *     </form>
 *   </Modal>
 */
const Body = React.memo(function ModalBody({ children }: ModalPartProps) {
  return <div className="Modal__body">{children}</div>;
});

/**
 * The footer must be the last element of the dialog. When a dialog has a
 * footer, the close button at the top does not show: "Cancel" in the footer
 * closes the dialog. A dialog with no action has no footer.
 */
const Footer = React.memo(function ModalFooter({ children }: ModalPartProps) {
  const { closeModal } = useContext(ModalCloseContext);

  return (
    <div className="Modal__footer">
      {closeModal && (
        <Button
          tone="ghost"
          size="small"
          label={{ id: 'messages.confirm.defaultCancel' }}
          className="Modal__footer__cancel"
          onClick={closeModal}
        />
      )}
      <div className="Modal__footer__actions">{children}</div>
    </div>
  );
});

export default Object.assign(Modal, {
  Body,
  Footer,
});
