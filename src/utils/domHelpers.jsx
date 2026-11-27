import { flushSync } from 'react-dom';

let supportsDisplayTransition;

export function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

export function supportsTopLayerExit() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export async function closeDialogAnimated(dialog, returnValue = '') {
  if (!dialog || !dialog.open) return;
  if (returnValue !== undefined) {
    dialog.returnValue = returnValue;
  }
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 450)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  if (dialog.open) {
    dialog.close(returnValue);
  }
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function runViewTransition(updateStateSync) {
  if (
    typeof document === 'undefined' ||
    prefersReducedMotion() ||
    typeof document.startViewTransition !== 'function'
  ) {
    updateStateSync();
    return Promise.resolve();
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => {
      updateStateSync();
    });
  });
  return transition.finished.catch(() => {});
}

export function attachFormValidationSync(form) {
  if (!form) return { cleanup: () => {}, resetAll: () => {} };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const syncEl = (el, allowFallbackClassUpdate = false) => {
    if (!el.matches?.('input, select, textarea')) return;

    let invalid;
    if (supportsUserInvalid) {
      invalid = el.matches(':user-invalid');
    } else {
      if (allowFallbackClassUpdate) {
        const valid = el.validity.valid;
        el.classList.toggle('user-invalid-fallback', !valid);
        el.classList.toggle('user-valid-fallback', valid);
      }
      invalid = el.classList.contains('user-invalid-fallback');
    }

    if (invalid) {
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
    }
  };

  const resetAll = () => {
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      dirtyState.delete(el);
      el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
      el.setCustomValidity?.('');
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
    });
  };

  resetAll();

  const onBlur = (e) => {
    const el = e.target;
    if (!el.checkValidity) return;
    if (!supportsUserInvalid) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(el, state);
      syncEl(el, state.hasInteracted);
    } else {
      syncEl(el);
    }
  };

  const onInput = (e) => {
    const el = e.target;
    if (!el.checkValidity) return;
    if (!supportsUserInvalid) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
      if (state.hasBlurred) syncEl(el, true);
    } else if (el.hasAttribute('aria-invalid')) {
      syncEl(el);
    }
  };

  const onInvalid = (e) => {
    const el = e.target;
    if (!supportsUserInvalid) {
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
    }
    syncEl(el, true);
  };

  form.addEventListener('blur', onBlur, true);
  form.addEventListener('input', onInput);
  form.addEventListener('invalid', onInvalid, true);

  return {
    resetAll,
    cleanup() {
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('invalid', onInvalid, true);
    },
  };
}
