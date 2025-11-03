"use client";

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

type Task = {
  id: string;
  title: string;
  description?: string;
  status: 'backlog' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  assignee?: string;
};

type Project = {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  tasks: Task[];
};

type Store = { projects: Project[] };
const STORAGE_KEY = 'pm.projects.v1';

function loadStore(): Store {
  if (typeof window === 'undefined') return { projects: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { projects: [] };
    return JSON.parse(raw) as Store;
  } catch {
    return { projects: [] };
  }
}

function saveStore(store: Store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = String(params?.id || '');
  const [store, setStore] = useState<Store>({ projects: [] });
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<'low'|'medium'|'high'>('medium');

  useEffect(() => {
    setStore(loadStore());
  }, []);

  const project = useMemo(() => store.projects.find(p => p.id === projectId), [store, projectId]);

  useEffect(() => {
    if (!project) return;
    document.title = `${project.name} ? Projector`;
  }, [project]);

  if (!project) {
    return (
      <main>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2>Project not found</h2>
              <p style={{ color: 'var(--muted)' }}>It may have been deleted or your local storage was cleared.</p>
            </div>
            <Link href="/" className="button">Back to Home</Link>
          </div>
        </div>
      </main>
    );
  }

  function updateProject(next: Project) {
    const updated: Store = {
      projects: store.projects.map(p => p.id === next.id ? next : p)
    };
    setStore(updated);
    saveStore(updated);
  }

  function addTask() {
    if (!newTitle.trim()) return;
    const task: Task = {
      id: Math.random().toString(36).slice(2) + Date.now().toString(36),
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      status: 'backlog',
      priority: newPriority,
    };
    updateProject({ ...project, tasks: [task, ...project.tasks] });
    setNewTitle('');
    setNewDesc('');
  }

  function removeTask(id: string) {
    updateProject({ ...project, tasks: project.tasks.filter(t => t.id !== id) });
  }

  function onDrop(status: Task['status'], ev: React.DragEvent<HTMLDivElement>) {
    ev.preventDefault();
    const id = ev.dataTransfer.getData('text/plain');
    const task = project.tasks.find(t => t.id === id);
    if (!task) return;
    updateProject({
      ...project,
      tasks: project.tasks.map(t => t.id === id ? { ...t, status } : t),
    });
  }

  function allowDrop(ev: React.DragEvent) {
    ev.preventDefault();
  }

  function setPriority(id: string, priority: Task['priority']) {
    updateProject({ ...project, tasks: project.tasks.map(t => t.id === id ? { ...t, priority } : t) });
  }

  const backlog = project.tasks.filter(t => t.status === 'backlog');
  const inProgress = project.tasks.filter(t => t.status === 'in_progress');
  const done = project.tasks.filter(t => t.status === 'done');

  return (
    <main>
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0 }}>{project.name}</h2>
            <div style={{ color: 'var(--muted)' }}>{project.description || 'No description'}</div>
          </div>
          <Link href="/" className="button secondary">? Back</Link>
        </div>
        <hr className="sep" />
        <div className="grid cols-3">
          <input className="input" placeholder="Task title" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
          <input className="input" placeholder="Description (optional)" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
          <div style={{ display:'flex', gap:8 }}>
            <select className="select" value={newPriority} onChange={e => setNewPriority(e.target.value as any)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button className="button" onClick={addTask}>Add Task</button>
          </div>
        </div>
      </div>

      <section className="board">
        <div className="column" onDrop={(e) => onDrop('backlog', e)} onDragOver={allowDrop}>
          <h3>Backlog</h3>
          {backlog.map(t => (
            <article key={t.id} className="task" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}>
              <div style={{ display:'flex', justifyContent:'space-between', gap:8 }}>
                <strong>{t.title}</strong>
                <button className="button secondary" onClick={() => removeTask(t.id)}>Remove</button>
              </div>
              {t.description && <div style={{ color:'var(--muted)' }}>{t.description}</div>}
              <div style={{ marginTop:8, display:'flex', gap:8, alignItems:'center' }}>
                <span className={`tag ${t.priority}`}>{t.priority}</span>
                <PrioritySelector current={t.priority} onChange={(p) => setPriority(t.id, p)} />
              </div>
            </article>
          ))}
        </div>
        <div className="column" onDrop={(e) => onDrop('in_progress', e)} onDragOver={allowDrop}>
          <h3>In Progress</h3>
          {inProgress.map(t => (
            <article key={t.id} className="task" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}>
              <div style={{ display:'flex', justifyContent:'space-between', gap:8 }}>
                <strong>{t.title}</strong>
                <button className="button secondary" onClick={() => removeTask(t.id)}>Remove</button>
              </div>
              {t.description && <div style={{ color:'var(--muted)' }}>{t.description}</div>}
              <div style={{ marginTop:8, display:'flex', gap:8, alignItems:'center' }}>
                <span className={`tag ${t.priority}`}>{t.priority}</span>
                <PrioritySelector current={t.priority} onChange={(p) => setPriority(t.id, p)} />
              </div>
            </article>
          ))}
        </div>
        <div className="column" onDrop={(e) => onDrop('done', e)} onDragOver={allowDrop}>
          <h3>Done</h3>
          {done.map(t => (
            <article key={t.id} className="task" draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}>
              <div style={{ display:'flex', justifyContent:'space-between', gap:8 }}>
                <strong>{t.title}</strong>
                <button className="button secondary" onClick={() => removeTask(t.id)}>Remove</button>
              </div>
              {t.description && <div style={{ color:'var(--muted)' }}>{t.description}</div>}
              <div style={{ marginTop:8, display:'flex', gap:8, alignItems:'center' }}>
                <span className={`tag ${t.priority}`}>{t.priority}</span>
                <PrioritySelector current={t.priority} onChange={(p) => setPriority(t.id, p)} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function PrioritySelector({ current, onChange }: { current: 'low'|'medium'|'high', onChange: (p: 'low'|'medium'|'high') => void }) {
  return (
    <div style={{ display:'flex', gap:6 }}>
      <button className="button secondary" onClick={() => onChange('low')} style={{ opacity: current==='low'?1:.6 }}>Low</button>
      <button className="button secondary" onClick={() => onChange('medium')} style={{ opacity: current==='medium'?1:.6 }}>Med</button>
      <button className="button secondary" onClick={() => onChange('high')} style={{ opacity: current==='high'?1:.6 }}>High</button>
    </div>
  );
}
