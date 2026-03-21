import React, { useState, useEffect } from 'react';

const PHASE_COLORS = [
  '#006D77','#185FA5','#534AB7','#BA7517',
  '#A32D2D','#0F6E56','#5C3D8F','#C95E0A',
];

export default function PhaseModal({ phase, onSave, onClose }) {
  const [name,  setName]  = useState(phase?.name  || '');
  const [color, setColor] = useState(phase?.color || '#006D77');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), color });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{phase ? 'Edit section' : 'Add section'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Section name</label>
            <input
              className="form-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Phase 1 — Foundation"
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <div className="color-row">
              {PHASE_COLORS.map(c => (
                <div
                  key={c}
                  className={`color-swatch${color === c ? ' selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={saving || !name.trim()}>
              {saving ? 'Saving…' : (phase ? 'Save' : 'Add section')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
