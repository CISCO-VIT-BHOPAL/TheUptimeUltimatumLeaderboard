import { useEffect, useId, useRef, useState } from 'react';
import { ModalDialog } from './ModalDialog.jsx';
import { attachFormValidationSync } from '../utils/domHelpers.jsx';
import { getTeamScore } from '../utils/ranking.jsx';

export function TeamModal({ open, team, existingTeams, onClose, onSave, onDelete }) {
  const formRef = useRef(null);
  const nameInputRef = useRef(null);
  const syncRef = useRef(null);
  const deleteTimerRef = useRef(null);

  const nameId = useId();
  const nameHintId = useId();
  const nameErrId = useId();
  const scoreId = useId();
  const scoreErrId = useId();

  const [name, setName] = useState('');
  const [score, setScore] = useState('0');
  const [deleteArmed, setDeleteArmed] = useState(false);

  const isEditing = Boolean(team);

  useEffect(() => {
    if (!formRef.current) return undefined;
    syncRef.current = attachFormValidationSync(formRef.current);
    return () => syncRef.current?.cleanup();
  }, []);

  useEffect(() => {
    clearTimeout(deleteTimerRef.current);
    setDeleteArmed(false);

    if (open) {
      if (team) {
        setName(team.name);
        setScore(String(getTeamScore(team)));
      } else {
        setName('');
        setScore('0');
      }
      requestAnimationFrame(() => {
        syncRef.current?.resetAll();
        nameInputRef.current?.focus();
      });
    }

    return () => clearTimeout(deleteTimerRef.current);
  }, [open, team]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const rawName = name.trim();
    const editingId = team?.id || '';

    const duplicate = existingTeams.some(
      (t) => t.id !== editingId && t.name.trim().toLowerCase() === rawName.toLowerCase()
    );
    if (duplicate) {
      nameInputRef.current?.setCustomValidity('A team with this name already exists.');
    } else {
      nameInputRef.current?.setCustomValidity('');
    }

    if (!formRef.current?.checkValidity()) {
      formRef.current?.querySelector(':invalid')?.focus();
      return;
    }

    onSave({
      id: editingId || null,
      name: rawName,
      score: Math.max(0, Math.min(99999, Math.round(Number(score || 0)))),
    });
  };

  const handleDeleteClick = () => {
    if (!team) return;
    if (!deleteArmed) {
      setDeleteArmed(true);
      deleteTimerRef.current = setTimeout(() => setDeleteArmed(false), 4000);
      return;
    }
    onDelete?.(team);
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Team' : 'Add Team'}
      subtitle={
        isEditing
          ? `Update team name or score for ${team.name}.`
          : 'Add a new team to the leaderboard.'
      }
      closedby="any"
      closeLabel="Close team dialog"
    >
      <form ref={formRef} className="form-stack" method="post" onSubmit={handleSubmit} noValidate>
        <div className="field-group">
          <label htmlFor={nameId}>Team Name</label>
          <span id={nameHintId} className="field-hint">
            Required, 2–40 characters, unique team name.
          </span>
          <input
            ref={nameInputRef}
            type="text"
            id={nameId}
            name="teamName"
            className="input-control"
            value={name}
            onChange={(e) => {
              nameInputRef.current?.setCustomValidity('');
              setName(e.target.value);
            }}
            minLength={2}
            maxLength={40}
            aria-describedby={nameHintId}
            data-error={nameErrId}
            required
          />
          <span id={nameErrId} className="error-msg">
            Error: Enter a unique team name (2–40 characters).
          </span>
        </div>

        <div className="field-group">
          <label htmlFor={scoreId}>Score</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            id={scoreId}
            name="teamScore"
            className="input-control"
            value={score}
            data-error={scoreErrId}
            onChange={(e) => setScore(e.target.value.replace(/[^0-9]/g, ''))}
            required
          />
          <span id={scoreErrId} className="error-msg">
            Error: Enter a valid numeric score.
          </span>
        </div>

        <div className="dialog-actions">
          {isEditing ? (
            <button
              type="button"
              className="btn-pill btn-danger-outline btn-sm"
              onClick={handleDeleteClick}
            >
              {deleteArmed ? 'Confirm Delete?' : 'Delete Team'}
            </button>
          ) : null}

          <div className="dialog-actions-end">
            <button type="button" className="btn-pill btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-pill btn-primary-glow">
              Save Team
            </button>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
