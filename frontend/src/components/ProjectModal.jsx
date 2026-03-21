import React, { useState, useEffect } from 'react';

const COLORS = [
  '#006D77','#185FA5','#534AB7','#BA7517',
  '#A32D2D','#0F6E56','#5C3D8F','#C95E0A',
  '#3D5A80','#1C6B3A','#7B3F00','#1a1a2e',
];
const ICONS = ['📋','🚀','🏗️','🤖','📱','🛰️','⚡','🌍','🔧','📊','🎯','💡'];

export default function ProjectModal({ project, onSave, onClose }) {
  const [name,  setName]  = useState(project?.name  || '');
  const [desc,  setDesc]  = useState(project?.description || '');
  const [color, setColor] = useState(project?.color || '#006D77');
  const [icon,  setIcon]  = useState(project?.icon  || '📋');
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
      await onSave({ name: name.trim(), description: desc.trim(), color, icon });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{project ? 'Edit project' : 'New project'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Project name</label>
            <input
              className="form-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. SMWCS Backend"
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-input"
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="What is this project?"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Icon</label>
            <div className="color-row" style={{ flexWrap: 'wrap', gap: '8px' }}>
              {ICONS.map(ic => (
                <button
                  key={ic} type="button"
                  onClick={() => setIcon(ic)}
                  style={{
                    width: 36, height: 36, borderRadius: 8,
                    border: icon === ic ? '2px solid var(--text)' : '1px solid var(--border-md)',
                    background: 'var(--surface2)',
                    cursor: 'pointer', fontSize: 18,
                  }}
                >{ic}</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <div className="color-row">
              {COLORS.map(c => (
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
              {saving ? 'Saving…' : (project ? 'Save changes' : 'Create project')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
