import React from 'react';

export default function HomePage({ projects, stats, onSelect, onNew, onEdit, onDelete }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">All projects</div>
          <div className="page-sub">
            {projects.length === 0
              ? 'No projects yet — create your first one'
              : `${projects.length} project${projects.length !== 1 ? 's' : ''}`}
          </div>
        </div>
        <button className="btn primary" onClick={onNew}>＋ New project</button>
      </div>

      {projects.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">📋</div>
          <div className="empty-title">No projects yet</div>
          <div className="empty-sub">Create a project to start tracking tasks</div>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => {
            const s = stats[p._id] || { total: 0, done: 0, pct: 0 };
            return (
              <div
                key={p._id}
                className="project-card"
                onClick={() => onSelect(p._id)}
              >
                <div className="project-card-accent" style={{ background: p.color }} />
                <div className="project-icon">{p.icon}</div>
                <div className="project-name">{p.name}</div>
                <div className="project-desc">{p.description || 'No description'}</div>
                <div className="project-progress-bar">
                  <div
                    className="project-progress-fill"
                    style={{ width: `${s.pct}%`, background: p.color }}
                  />
                </div>
                <div className="project-progress-label">
                  <span>{s.done}/{s.total} tasks</span>
                  <span>{s.pct}%</span>
                </div>

                {/* action buttons */}
                <div
                  style={{ display: 'flex', gap: 6, marginTop: 12 }}
                  onClick={e => e.stopPropagation()}
                >
                  <button
                    className="btn sm"
                    onClick={() => onEdit(p)}
                    style={{ flex: 1 }}
                  >✏️ Edit</button>
                  <button
                    className="btn sm danger"
                    onClick={() => {
                      if (window.confirm(`Delete "${p.name}" and all its tasks?`)) onDelete(p._id);
                    }}
                  >🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
