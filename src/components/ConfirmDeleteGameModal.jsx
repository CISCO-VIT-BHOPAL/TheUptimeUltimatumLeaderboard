import { useEffect, useRef } from 'react';
import { ModalDialog } from './ModalDialog.jsx';

export function ConfirmDeleteGameModal({ game, onClose, onConfirm }) {
  const cancelBtnRef = useRef(null);
  const open = Boolean(game);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => cancelBtnRef.current?.focus());
    }
  }, [open]);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={game ? `Delete Game ${game.code}?` : 'Delete Game?'}
      subtitle={
        game
          ? `Are you sure you want to delete "${game.name}"? Remaining rounds will be renumbered automatically.`
          : ''
      }
      closedby="closerequest"
      closeLabel="Close delete game confirmation"
    >
      <div className="dialog-actions">
        <div className="dialog-actions-end">
          <button ref={cancelBtnRef} type="button" className="btn-pill btn-ghost" onClick={onClose}>
            Keep Game
          </button>
          <button type="button" className="btn-pill btn-danger-outline" onClick={onConfirm}>
            Delete Game
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
