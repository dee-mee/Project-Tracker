import React, { useState, useEffect, useCallback } from 'react';
import './index.css';
import { ToastProvider, useToast } from './Toast.jsx';
import Sidebar from './components/Sidebar.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import HomePage from './pages/HomePage.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import { api } from './api.js';

function AppInner() {
  const toast = useToast();
  const [projects,    setProjects]    = useState([]);
  const [stats,       setStats]       = useState({});   // { projectId: { total, done, pct } }
  const [activeId,    setActiveId]    = useState(null);
  const [projModal,   setProjModal]   = useState(null); // null | 'new' | project obj
  const [loading,     setLoading]     = useState(true);

  // load all projects on mount
  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.getProjects();
      setProjects(list);
      // load stats for each
      const statsArr = await Promise.all(list.map(p => api.getProjectStats(p._id).catch(() => null)));
      const statsMap = {};
      list.forEach((p, i) => { if (statsArr[i]) statsMap[p._id] = statsArr[i]; });
      setStats(statsMap);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const activeProject = projects.find(p => p._id === activeId) || null;

  const handleStatsUpdate = useCallback((id, s) => {
    setStats(prev => ({ ...prev, [id]: s }));
  }, []);

  const saveProject = async data => {
    if (projModal && projModal._id) {
      // edit
      const updated = await api.updateProject(projModal._id, data);
      setProjects(prev => prev.map(p => p._id === updated._id ? updated : p));
      toast('Project updated');
    } else {
      // create
      const created = await api.createProject(data);
      setProjects(prev => [created, ...prev]);
      setStats(prev => ({ ...prev, [created._id]: { total: 0, done: 0, pct: 0 } }));
      setActiveId(created._id);
      toast(`Project "${created.name}" created`);
    }
  };

  const deleteProject = async id => {
    await api.deleteProject(id);
    setProjects(prev => prev.filter(p => p._id !== id));
    setStats(prev => { const n = {...prev}; delete n[id]; return n; });
    if (activeId === id) setActiveId(null);
    toast('Project deleted');
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading" style={{ flex: 1 }}>Connecting to server…</div>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar
        projects={projects}
        stats={stats}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={() => setProjModal('new')}
        onHome={() => setActiveId(null)}
      />

      <main className="main">
        {activeId ? (
          <ProjectPage
            key={activeId}
            projectId={activeId}
            project={activeProject}
            onEditProject={() => setProjModal(activeProject)}
            onStatsUpdate={handleStatsUpdate}
          />
        ) : (
          <HomePage
            projects={projects}
            stats={stats}
            onSelect={setActiveId}
            onNew={() => setProjModal('new')}
            onEdit={p => setProjModal(p)}
            onDelete={deleteProject}
          />
        )}
      </main>

      {projModal && (
        <ProjectModal
          project={projModal === 'new' ? null : projModal}
          onSave={saveProject}
          onClose={() => setProjModal(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  );
}
