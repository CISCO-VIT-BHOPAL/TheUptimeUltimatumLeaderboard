import { useEffect, useRef } from 'react';
import { ModalDialog } from './ModalDialog.jsx';

export function ConfirmResetModal({ open, onClose, onConfirm }) {
  const keepBtnRef = useRef(null);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => keepBtnRef.current?.focus());
    }
  }, [open]);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Reset Leaderboard?"
      subtitle="This clears all teams and scores and resets the leaderboard to Game 01."
      closedby="closerequest"
      closeLabel="Close confirmation dialog"
    >
      <div className="dialog-actions">
        <div className="dialog-actions-end">
          <button ref={keepBtnRef} type="button" className="btn-pill btn-ghost" onClick={onClose}>
            Keep Current Data
          </button>
          <button type="button" className="btn-pill btn-danger-outline" onClick={onConfirm}>
            Clear &amp; Reset
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
