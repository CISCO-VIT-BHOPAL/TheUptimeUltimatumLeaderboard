import { useEffect, useId, useRef } from 'react';
import { closeDialogAnimated, supportsTopLayerExit } from '../utils/domHelpers.jsx';

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  closedby = 'any',
  showCloseButton = true,
  closeLabel = 'Close dialog',
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const closingFromPropRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      closingFromPropRef.current = true;
      closeDialogAnimated(dialog, '').finally(() => {
        closingFromPropRef.current = false;
      });
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event) => {
      if (closedby === 'none') {
        event.preventDefault();
        return;
      }
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeDialogAnimated(dialog, '');
      }
    };

    const handleClose = () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      if (!closingFromPropRef.current) {
        onClose?.();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    // Light-dismiss fallback when closedby="any" isn't natively supported (e.g. Safari)
    let cleanupOutside = null;
    if (!('closedBy' in HTMLDialogElement.prototype) && closedby === 'any') {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e) => {
        pressedOutside = outside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && outside(e)) closeDialogAnimated(dialog, '');
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupOutside = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      cleanupOutside?.();
    };
  }, [closedby, onClose]);

  return (
    <dialog
      ref={dialogRef}
      {...(closedby ? { closedby } : {})}
      aria-labelledby={titleId}
    >
      <div className="dialog-inner">
        <div className="dialog-header">
          <div>
            <h1 id={titleId} className="dialog-title">
              {title}
            </h1>
            {subtitle && <p className="dialog-sub">{subtitle}</p>}
          </div>
          {showCloseButton && (
            <button
              type="button"
              className="dialog-close-btn"
              aria-label={closeLabel}
              onClick={() => onClose?.()}
            >
              &times;
            </button>
          )}
        </div>
        {children}
      </div>
    </dialog>
  );
}
