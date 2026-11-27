import { useEffect, useRef } from 'react';
import { useLeaderboard } from '../context/LeaderboardContext.jsx';

function ToastItem({ item, stackIndex, onDismiss }) {
  const toastRef = useRef(null);
  const timerRef = useRef(null);
  const remainingRef = useRef(item.durationMs || 4500);
  const startedAtRef = useRef(Date.now());
  const priorFocusRef = useRef(null);

  useEffect(() => {
    const el = toastRef.current;
    if (!el) return;

    try {
      el.showPopover?.();
    } catch {
      el.classList.add('is-fallback-open');
    }

    const schedule = () => {
      if (remainingRef.current <= 0) return;
      startedAtRef.current = Date.now();
      timerRef.current = setTimeout(() => onDismiss(item.id), remainingRef.current);
    };
    schedule();

    return () => {
      clearTimeout(timerRef.current);
      try {
        el.hidePopover?.();
      } catch {
        // Ignore
      }
    };
  }, [item.id, onDismiss]);

  const handleFocusIn = () => {
    priorFocusRef.current = document.activeElement;
    clearTimeout(timerRef.current);
    remainingRef.current = Math.max(1200, remainingRef.current - (Date.now() - startedAtRef.current));
  };

  const handleFocusOut = () => {
    if (remainingRef.current <= 0) return;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => onDismiss(item.id), remainingRef.current);
  };

  const handleManualClose = () => {
    clearTimeout(timerRef.current);
    onDismiss(item.id);
    if (priorFocusRef.current?.isConnected) {
      priorFocusRef.current.focus();
    }
  };

  return (
    <div
      ref={toastRef}
      className={`toast-item toast-${item.type || 'info'}`}
      style={{ '--toast-index': String(stackIndex) }}
      onFocus={handleFocusIn}
      onBlur={handleFocusOut}
      {...({ popover: 'manual' })}
    >
      <span className="toast-text">{item.message}</span>
      <button
        type="button"
        className="toast-close"
        aria-label="Dismiss notification"
        onClick={handleManualClose}
      >
        &times;
      </button>
    </div>
  );
}

export function ToastRegion() {
  const { toasts, dismissToast, announcement } = useLeaderboard();

  return (
    <>
      <div id="toast-region" className="toast-region" role="region" aria-label="Notifications">
        {toasts.map((item, idx) => (
          <ToastItem
            key={item.id}
            item={item}
            stackIndex={toasts.length - 1 - idx}
            onDismiss={dismissToast}
          />
        ))}
      </div>
      <div id="live-announcer" className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </>
  );
}
