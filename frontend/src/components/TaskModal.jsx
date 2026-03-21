import React, { useState, useEffect } from 'react';

const TAG_OPTIONS = [
  { value: 'core',     label: 'core',     color: 'var(--red)',    bg: 'var(--red-lt)'    },
  { value: 'AI/ML',    label: 'AI/ML',    color: 'var(--purple)', bg: 'var(--purple-lt)' },
  { value: 'IoT',      label: 'IoT',      color: 'var(--blue)',   bg: 'var(--blue-lt)'   },
  { value: 'frontend', label: 'frontend', color: 'var(--green)',  bg: 'var(--green-lt)'  },
  { value: 'DevOps',   label: 'DevOps',   color: 'var(--amber)',  bg: 'var(--amber-lt)'  },
  { value: 'general',  label: 'general',  color: 'var(--text-2)', bg: 'var(--surface2)'  },
];

export default function TaskModal({ phases, defaultPhase, onSave, onClose }) {
  const [label, setLabel]   = useState('');
  const [phase, setPhase]   = useState(defaultPhase || phases[0]?.name || 'General');
  const [tag,   setTag]     = useState('core');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!label.trim()) return;
    setSaving(true);
    try {
      await onSave({ label: label.trim(), phase, tag });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>Add task</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Task description</label>
            <input
              className="form-input"
              value={label}
              onChange={e => setLabel(e.target.value)}
              placeholder="e.g. Build auth-service JWT endpoints"
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phase / Section</label>
            <select
              className="form-select"
              value={phase}
              onChange={e => setPhase(e.target.value)}
            >
              {phases.map(p => (
                <option key={p._id || p.name} value={p.name}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Tag</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {TAG_OPTIONS.map(t => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTag(t.value)}
                  className="tag"
                  style={{
                    background: t.bg,
                    color: t.color,
                    border: tag === t.value ? `2px solid ${t.color}` : '2px solid transparent',
                    cursor: 'pointer',
                    fontSize: 12,
                    padding: '4px 10px',
                  }}
                >{t.label}</button>
              ))}
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={saving || !label.trim()}>
              {saving ? 'Adding…' : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
