import React from 'react';

export default function Sidebar({ projects, stats, activeId, onSelect, onNew, onHome }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Project Tracker</h1>
        <p>MongoDB · Django · React</p>
      </div>

      <div className="sidebar-section" style={{ paddingTop: 16 }}>
        <button
          className={`sidebar-item${!activeId ? ' active' : ''}`}
          onClick={onHome}
        >
          <span style={{ fontSize: 14 }}>🏠</span>
          All projects
          <span className="prog">{projects.length}</span>
        </button>
      </div>

      {projects.length > 0 && (
        <div className="sidebar-section" style={{ flex: 1, overflowY: 'auto' }}>
          <div className="sidebar-section-label" style={{ marginTop: 8 }}>Projects</div>
          {projects.map(p => {
            const s = stats[p._id];
            const pct = s ? s.pct : 0;
            const label = pct === 100 ? '✓' : `${pct}%`;
            return (
              <button
                key={p._id}
                className={`sidebar-item${activeId === p._id ? ' active' : ''}`}
                onClick={() => onSelect(p._id)}
              >
                <div className="dot" style={{ background: p.color }} />
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.icon} {p.name}
                </span>
                <span className="prog">{label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div style={{ padding: '8px 12px 16px', marginTop: 'auto' }}>
        <button className="sidebar-add-project" onClick={onNew}>
          <span style={{ fontSize: 16 }}>＋</span>
          New project
        </button>
      </div>
    </aside>
  );
}
