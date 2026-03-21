import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../api.js';
import TaskModal from '../components/TaskModal.jsx';
import PhaseModal from '../components/PhaseModal.jsx';
import { useToast } from '../Toast.jsx';

const TAG_STYLES = {
  'core':     { color: 'var(--red)',    bg: 'var(--red-lt)'    },
  'AI/ML':    { color: 'var(--purple)', bg: 'var(--purple-lt)' },
  'IoT':      { color: 'var(--blue)',   bg: 'var(--blue-lt)'   },
  'frontend': { color: 'var(--green)',  bg: 'var(--green-lt)'  },
  'DevOps':   { color: 'var(--amber)',  bg: 'var(--amber-lt)'  },
  'general':  { color: 'var(--text-2)', bg: 'var(--surface2)'  },
};

function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

// ── Single task row ──────────────────────────────────────────────────────────
function TaskRow({ task, onToggle, onDelete }) {
  const ts = TAG_STYLES[task.tag] || TAG_STYLES.general;
  return (
    <div className="task-row">
      <div
        className={`task-cb${task.done ? ' done' : ''}`}
        onClick={() => onToggle(task)}
      />
      <div style={{ flex: 1 }}>
        <span className={`task-label${task.done ? ' done' : ''}`}>
          {task.label}
          <span className="tag" style={{ background: ts.bg, color: ts.color }}>
            {task.tag}
          </span>
        </span>
        {task.done && task.done_at && (
          <div className="done-date">✓ completed {fmtDate(task.done_at)}</div>
        )}
      </div>
      <div className="task-actions">
        <button
          className="task-del"
          onClick={() => onDelete(task._id)}
          title="Delete task"
        >×</button>
      </div>
    </div>
  );
}

// ── Phase accordion (contains sections, each section has tasks) ──────────────
function PhaseAccordion({ phase, tasks, onToggle, onDelete, onAddTask, filter }) {
  const [open, setOpen] = useState(true);

  // All tasks for this phase
  const phaseTasks = tasks.filter(t => t.phase === phase.name);

  // Apply filter
  const visibleTasks = filter === 'done'    ? phaseTasks.filter(t => t.done)
                     : filter === 'pending' ? phaseTasks.filter(t => !t.done)
                     : phaseTasks;

  // Hide whole phase if filter active and nothing to show
  if (filter !== 'all' && visibleTasks.length === 0) return null;

  // Group tasks by section (sub-group within the phase)
  // Tasks without a section field fall under a default group
  const sectionMap = {};
  visibleTasks.forEach(t => {
    const sec = t.section || 'Tasks';
    if (!sectionMap[sec]) sectionMap[sec] = [];
    sectionMap[sec].push(t);
  });
  const sections = Object.entries(sectionMap);

  // Stats always based on ALL phase tasks (not filtered)
  const done  = phaseTasks.filter(t => t.done).length;
  const total = phaseTasks.length;
  const pct   = total ? Math.round(done / total * 100) : 0;

  const badgeStyle = pct === 100
    ? { background: 'var(--green-lt)', color: 'var(--green)'  }
    : pct > 0
    ? { background: 'var(--blue-lt)',  color: 'var(--blue)'   }
    : { background: 'var(--surface2)', color: 'var(--text-3)' };

  return (
    <div className="phase-card">
      <div className="phase-header" onClick={() => setOpen(o => !o)}>
        <div className="phase-dot" style={{ background: phase.color }} />
        <div style={{ flex: 1 }}>
          <div className="phase-name">{phase.name}</div>
        </div>
        <div className="phase-meta">
          <span className="phase-prog">{done}/{total}</span>
          <span className="phase-badge" style={badgeStyle}>
            {pct === 100 ? 'Complete' : pct > 0 ? `${pct}%` : 'Not started'}
          </span>
          <span className={`chevron ${open ? 'open' : 'closed'}`}>▾</span>
        </div>
      </div>

      {open && (
        <div className="phase-body">
          {sections.length === 0 ? (
            <div className="section-group">
              <div style={{ padding: '8px 0', color: 'var(--text-3)', fontSize: 13 }}>
                No tasks yet
              </div>
            </div>
          ) : (
            sections.map(([secName, secTasks]) => (
              <div key={secName} className="section-group">
                {/* Only show section title if there are multiple sections */}
                {sections.length > 1 && (
                  <div className="section-title">{secName}</div>
                )}
                {secTasks.map(task => (
                  <TaskRow
                    key={task._id}
                    task={task}
                    onToggle={onToggle}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            ))
          )}

          <div style={{ padding: '8px 16px 10px' }}>
            <button
              className="btn sm"
              onClick={() => onAddTask(phase.name)}
              style={{ fontSize: 12, color: 'var(--text-3)' }}
            >＋ Add task to this phase</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main project page ────────────────────────────────────────────────────────
export default function ProjectPage({ projectId, project, onEditProject, onStatsUpdate }) {
  const toast = useToast();
  const [phases,     setPhases]     = useState([]);
  const [tasks,      setTasks]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [filter,     setFilter]     = useState('all');
  const [taskModal,  setTaskModal]  = useState(null);
  const [phaseModal, setPhaseModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ph, tk] = await Promise.all([
        api.getPhases(projectId),
        api.getTasks(projectId),
      ]);
      setPhases(ph);
      setTasks(tk);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { load(); }, [load]);

  // Push stats up to parent for sidebar percentage
  useEffect(() => {
    if (!onStatsUpdate) return;
    const total = tasks.length;
    const done  = tasks.filter(t => t.done).length;
    const pct   = total ? Math.round(done / total * 100) : 0;
    onStatsUpdate(projectId, { total, done, pct });
  }, [tasks, projectId, onStatsUpdate]);

  // ── Optimistic toggle ──
  const toggleTask = async task => {
    const nowDone = !task.done;
    setTasks(prev =>
      prev.map(t => t._id === task._id
        ? { ...t, done: nowDone, done_at: nowDone ? new Date().toISOString() : null }
        : t
      )
    );
    try {
      await api.updateTask(task._id, { done: nowDone });
      toast(nowDone ? 'Task completed ✓' : 'Marked incomplete');
    } catch {
      setTasks(prev =>
        prev.map(t => t._id === task._id ? task : t) // revert
      );
      toast('Failed to update — check backend is running');
    }
  };

  const deleteTask = async id => {
    setTasks(prev => prev.filter(t => t._id !== id));
    try {
      await api.deleteTask(id);
      toast('Task deleted');
    } catch {
      load();
    }
  };

  const addTask = async data => {
    const task = await api.createTask({ ...data, project_id: projectId });
    setTasks(prev => [...prev, task]);
    toast('Task added');
  };

  const addPhase = async data => {
    const ph = await api.createPhase({ ...data, project_id: projectId });
    setPhases(prev => [...prev, ph]);
    toast(`Section "${ph.name}" added`);
  };

  // ── Stats ──
  const total   = tasks.length;
  const done    = tasks.filter(t => t.done).length;
  const pct     = total ? Math.round(done / total * 100) : 0;
  const remaining = total - done;

  // Active phase = first phase that isn't 100% done
  const activePhaseName = (() => {
    for (const ph of phases) {
      const pt = tasks.filter(t => t.phase === ph.name);
      const pd = pt.filter(t => t.done).length;
      if (pt.length > 0 && pd < pt.length) return ph.name;
    }
    return total > 0 ? '✓ All done' : '—';
  })();

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div>
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          <div className="page-title">
            <span style={{ marginRight: 8 }}>{project?.icon}</span>
            {project?.name}
          </div>
          {project?.description && (
            <div className="page-sub">{project.description}</div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn sm" onClick={onEditProject}>✏️ Edit</button>
          <button className="btn sm" onClick={() => setPhaseModal(true)}>＋ Phase</button>
          <button
            className="btn primary sm"
            onClick={() => setTaskModal(phases[0]?.name || 'General')}
          >＋ Task</button>
        </div>
      </div>

      {/* ── Stats bar ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-n">{total}</div>
          <div className="stat-l">Total tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-n green">{done}</div>
          <div className="stat-l">Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-n" style={{ fontFamily: "'DM Mono', monospace" }}>{pct}%</div>
          <div className="stat-l">Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-n">{remaining}</div>
          <div className="stat-l">Remaining</div>
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div className="progress-wrap">
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, background: project?.color || 'var(--teal)' }}
        />
      </div>

      {/* ── Active phase label ── */}
      <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--text-3)' }}>
        Active phase: <span style={{ color: 'var(--text)', fontWeight: 500 }}>{activePhaseName}</span>
      </div>

      {/* ── Filter buttons ── */}
      <div className="filters">
        {[
          { key: 'all',     label: 'All tasks' },
          { key: 'pending', label: 'Pending' },
          { key: 'done',    label: 'Completed' },
        ].map(f => (
          <button
            key={f.key}
            className={`filter-btn${filter === f.key ? ' active' : ''}`}
            onClick={() => setFilter(f.key)}
          >{f.label}</button>
        ))}

        {/* Quick bulk actions */}
        {filter === 'pending' && tasks.filter(t => !t.done).length > 0 && (
          <button
            className="filter-btn"
            style={{ marginLeft: 'auto', color: 'var(--red)', borderColor: 'var(--red)' }}
            onClick={async () => {
              if (!window.confirm('Mark ALL pending tasks complete?')) return;
              const ids = tasks.filter(t => !t.done).map(t => t._id);
              await api.bulkUpdate(ids, true);
              setTasks(prev => prev.map(t => ({
                ...t, done: true, done_at: new Date().toISOString()
              })));
              toast(`${ids.length} tasks marked complete`);
            }}
          >Mark all complete</button>
        )}
      </div>

      {/* ── Phase accordions ── */}
      {phases.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">📂</div>
          <div className="empty-title">No phases yet</div>
          <div className="empty-sub">Add a phase to start organising tasks</div>
          <button
            className="btn primary"
            style={{ marginTop: 16 }}
            onClick={() => setPhaseModal(true)}
          >＋ Add first phase</button>
        </div>
      ) : (
        phases.map(ph => (
          <PhaseAccordion
            key={ph._id}
            phase={ph}
            tasks={tasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onAddTask={name => setTaskModal(name)}
            filter={filter}
          />
        ))
      )}

      {/* ── Modals ── */}
      {taskModal !== null && (
        <TaskModal
          phases={phases}
          defaultPhase={taskModal}
          onSave={addTask}
          onClose={() => setTaskModal(null)}
        />
      )}
      {phaseModal && (
        <PhaseModal
          onSave={addPhase}
          onClose={() => setPhaseModal(false)}
        />
      )}
    </div>
  );
}
