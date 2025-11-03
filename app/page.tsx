"use client";

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Lightweight UUID fallback to avoid extra dep if tree-shaken fails
function fallbackId() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: 'backlog' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  assignee?: string;
};

export type Project = {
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

export default function HomePage() {
  const [store, setStore] = useState<Store>({ projects: [] });
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const s = loadStore();
    if (s.projects.length === 0) {
      // Seed with a sample project
      const id = (uuidv4 || fallbackId)();
      const sample: Project = {
        id,
        name: 'Welcome Project',
        description: 'Try creating tasks and moving them across columns',
        createdAt: new Date().toISOString(),
        tasks: [
          { id: (uuidv4 || fallbackId)(), title: 'Write specs', status: 'backlog', priority: 'medium' },
          { id: (uuidv4 || fallbackId)(), title: 'Implement board', status: 'in_progress', priority: 'high' },
          { id: (uuidv4 || fallbackId)(), title: 'Ship to prod', status: 'done', priority: 'low' },
        ],
      };
      const seeded = { projects: [sample] };
      saveStore(seeded);
      setStore(seeded);
    } else {
      setStore(s);
    }
  }, []);

  function createProject() {
    if (!name.trim()) return;
    const id = (uuidv4 || fallbackId)();
    const next: Store = {
      projects: [
        {
          id,
          name: name.trim(),
          description: description.trim(),
          createdAt: new Date().toISOString(),
          tasks: [],
        },
        ...store.projects,
      ],
    };
    setStore(next);
    saveStore(next);
    setName('');
    setDescription('');
  }

  function deleteProject(id: string) {
    const next: Store = { projects: store.projects.filter(p => p.id !== id) };
    setStore(next);
    saveStore(next);
  }

  const projectCount = store.projects.length;

  return (
    <main>
      <div className="grid cols-2">
        <section className="card">
          <h2>Create a Project</h2>
          <p style={{ color: 'var(--muted)' }}>Projects are stored locally in your browser.</p>
          <div className="grid" style={{ marginTop: 12 }}>
            <input className="input" placeholder="Project name" value={name} onChange={e => setName(e.target.value)} />
            <textarea className="textarea" placeholder="Description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="button" onClick={createProject}>Create Project</button>
              <span className="kbd">?K</span>
              <span style={{ color: 'var(--muted)' }}>Quick search (not implemented)</span>
            </div>
          </div>
        </section>
        <section className="card">
          <h2>Projects</h2>
          <p style={{ color: 'var(--muted)' }}>{projectCount} total</p>
          <hr className="sep" />
          <div className="grid">
            {store.projects.map((p) => (
              <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{p.name}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 13 }}>{p.description || 'No description'}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link className="button" href={`/projects/${p.id}`}>Open</Link>
                  <button className="button secondary" onClick={() => deleteProject(p.id)}>Delete</button>
                </div>
              </div>
            ))}
            {store.projects.length === 0 && (
              <div style={{ color: 'var(--muted)' }}>No projects yet.</div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
