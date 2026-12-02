import { useEffect, useId, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { ModalDialog } from './ModalDialog.jsx';

const HEADER_PRIORITY_PATTERNS = [
  /team\s*name/i,
  /^team$/i,
  /squad|clan|group\s*name/i,
  /name/i,
];

function detectTeamColumnIndex(headerRow) {
  if (!Array.isArray(headerRow) || headerRow.length === 0) return 0;
  for (const pattern of HEADER_PRIORITY_PATTERNS) {
    const idx = headerRow.findIndex((cell) => pattern.test(String(cell || '').trim()));
    if (idx !== -1) return idx;
  }
  return 0;
}

export function ImportTeamsModal({ open, existingTeams = [], onClose, onImport }) {
  const fileInputRef = useRef(null);
  const fileId = useId();
  const colId = useId();
  const scoreId = useId();

  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState([]);
  const [hasHeader, setHasHeader] = useState(true);
  const [selectedCol, setSelectedCol] = useState(0);
  const [defaultScore, setDefaultScore] = useState('0');
  const [errorMsg, setErrorMsg] = useState('');
  const [parsing, setParsing] = useState(false);

  useEffect(() => {
    if (open) {
      setFileName('');
      setRows([]);
      setHasHeader(true);
      setSelectedCol(0);
      setDefaultScore('0');
      setErrorMsg('');
      setParsing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [open]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    setErrorMsg('');
    if (!file) {
      setFileName('');
      setRows([]);
      return;
    }

    setParsing(true);
    setFileName(file.name);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames?.[0];
      if (!firstSheetName) {
        setErrorMsg('The selected file has no readable worksheets.');
        setRows([]);
        return;
      }

      const sheet = workbook.Sheets[firstSheetName];
      const parsed = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
      const nonEmptyRows = parsed.filter(
        (r) => Array.isArray(r) && r.some((cell) => String(cell ?? '').trim() !== '')
      );

      if (nonEmptyRows.length === 0) {
        setErrorMsg('No rows found in the uploaded sheet.');
        setRows([]);
        return;
      }

      setRows(nonEmptyRows);
      setSelectedCol(detectTeamColumnIndex(nonEmptyRows[0]));
    } catch {
      setErrorMsg('Could not read this file. Please upload a valid .xlsx, .xls, or .csv file.');
      setRows([]);
    } finally {
      setParsing(false);
    }
  };

  const columnOptions = useMemo(() => {
    if (rows.length === 0) return [];
    const maxCols = Math.max(...rows.map((r) => r.length));
    const headerRow = rows[0] || [];
    return Array.from({ length: maxCols }, (_, idx) => {
      const rawLabel = hasHeader ? String(headerRow[idx] ?? '').trim() : '';
      return {
        index: idx,
        label: rawLabel || `Column ${idx + 1}`,
      };
    });
  }, [rows, hasHeader]);

  const preview = useMemo(() => {
    if (rows.length === 0) return { toImport: [], duplicates: [] };
    const existingSet = new Set(
      existingTeams.map((t) => String(t.name || '').trim().toLowerCase())
    );
    const seenInSheet = new Set();
    const toImport = [];
    const duplicates = [];

    const startIdx = hasHeader ? 1 : 0;
    for (let i = startIdx; i < rows.length; i += 1) {
      const rawName = String(rows[i]?.[selectedCol] ?? '')
        .replace(/\s+/g, ' ')
        .trim();
      if (!rawName) continue;
      const cleanName = rawName.slice(0, 48);
      const key = cleanName.toLowerCase();

      if (existingSet.has(key) || seenInSheet.has(key)) {
        duplicates.push(cleanName);
        continue;
      }
      seenInSheet.add(key);
      toImport.push(cleanName);
    }

    return { toImport, duplicates };
  }, [rows, hasHeader, selectedCol, existingTeams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (preview.toImport.length === 0) {
      setErrorMsg('No new team names found to import.');
      return;
    }
    const cleanScore = Math.max(0, Math.min(99999, Math.round(Number(defaultScore || 0))));
    onImport?.(preview.toImport, cleanScore);
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Import Teams from Excel / CSV"
      subtitle="Upload a Google Forms / Excel response sheet (.xlsx, .xls, or .csv) to add teams in bulk."
      closeLabel="Close import dialog"
    >
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        {errorMsg && (
          <div className="form-alert" role="alert">
            {errorMsg}
          </div>
        )}

        <div className="field-group">
          <label htmlFor={fileId}>Spreadsheet File (.xlsx, .xls, .csv)</label>
          <input
            ref={fileInputRef}
            id={fileId}
            type="file"
            accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
            className="input-control"
            onChange={handleFileChange}
          />
          {fileName && (
            <span className="field-hint">
              {parsing ? 'Reading file...' : `Loaded: ${fileName} (${rows.length} rows)`}
            </span>
          )}
        </div>

        {columnOptions.length > 0 && (
          <>
            <div className="field-group">
              <label htmlFor={colId}>Team Name Column</label>
              <select
                id={colId}
                className="input-control"
                value={selectedCol}
                onChange={(e) => setSelectedCol(Number(e.target.value))}
              >
                {columnOptions.map((col) => (
                  <option key={col.index} value={col.index}>
                    {col.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-label-row">
              <label className="toggle-chip" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={hasHeader}
                  onChange={(e) => setHasHeader(e.target.checked)}
                />
                <span>First row is header</span>
              </label>

              <div className="field-group" style={{ width: '130px' }}>
                <label htmlFor={scoreId}>Starting Score</label>
                <input
                  id={scoreId}
                  type="number"
                  min={0}
                  max={99999}
                  className="input-control"
                  value={defaultScore}
                  onChange={(e) => setDefaultScore(e.target.value)}
                />
              </div>
            </div>

            <div className="form-status" role="status">
              <strong>{preview.toImport.length}</strong> new team
              {preview.toImport.length === 1 ? '' : 's'} ready to import
              {preview.duplicates.length > 0
                ? ` (${preview.duplicates.length} duplicate${preview.duplicates.length === 1 ? '' : 's'} skipped)`
                : ''}
              .
            </div>

            {preview.toImport.length > 0 && (
              <div
                style={{
                  maxHeight: '140px',
                  overflowY: 'auto',
                  padding: '0.6rem 0.75rem',
                  border: '2px solid rgba(164, 92, 255, 0.4)',
                  borderRadius: '4px',
                  background: 'rgba(12, 2, 31, 0.75)',
                  fontSize: '0.82rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.4rem',
                }}
                aria-label="Preview of teams to import"
              >
                {preview.toImport.map((name) => (
                  <span
                    key={name}
                    style={{
                      padding: '0.18rem 0.5rem',
                      background: 'rgba(92, 48, 166, 0.45)',
                      border: '1px solid rgba(0, 229, 255, 0.4)',
                      borderRadius: '4px',
                    }}
                  >
                    {name}
                  </span>
                ))}
              </div>
            )}
          </>
        )}

        <div className="dialog-actions">
          <div className="dialog-actions-end">
            <button type="button" className="btn-pill btn-ghost btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-pill btn-primary-glow btn-sm"
              disabled={parsing || preview.toImport.length === 0}
            >
              Import {preview.toImport.length > 0 ? `${preview.toImport.length} ` : ''}Teams
            </button>
          </div>
        </div>
      </form>
    </ModalDialog>
  );
}
