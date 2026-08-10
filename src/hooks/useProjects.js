import { useCallback, useEffect, useRef, useState } from 'react';
import {
  loadProjects,
  insertProject,
  updateProjectInDb,
  deleteProjectFromDb,
  nextSeq,
} from '../lib/db';

const SEED = [
  { name: 'Habit Tracker CLI',   desc: 'Terminal app for logging daily habits with streaks and a heatmap view.',  link: 'https://github.com/you/habit-tracker', date: '2026-02-14', status: 'done'     },
  { name: 'Recipe Box',          desc: 'Personal recipe manager with tags, scaling, and shopping list export.',    link: 'https://github.com/you/recipe-box',    date: '2026-05-01', status: 'progress' },
  { name: 'Weekend Weather Bot', desc: 'Slack bot that posts a weekend forecast every Friday afternoon.',          link: '',                                     date: '2026-06-20', status: 'planning' },
];

export function useProjects() {
  const [items, setItems]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saveError, setSaveError] = useState('');
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadProjects().then(async loaded => {
      if (cancelled) return;
      if (loaded.length === 0) {
        // First run — seed the database
        const seeded = [];
        for (const s of SEED) {
          const p = { id: crypto.randomUUID(), seq: nextSeq(), ...s };
          try { await insertProject(p); } catch {}
          seeded.push(p);
        }
        setItems(seeded);
      } else {
        setItems(loaded);
      }
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  const withError = useCallback(async (fn) => {
    setSaveError('');
    try { await fn(); }
    catch (err) { setSaveError(err.message); }
  }, []);

  const addProject = useCallback((data) => {
    const p = { id: crypto.randomUUID(), seq: nextSeq(), ...data };
    setItems(prev => [...prev, p]);
    withError(() => insertProject(p));
    return p.id;
  }, [withError]);

  const updateProject = useCallback((id, data) => {
    setItems(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
    withError(() => updateProjectInDb(id, data));
  }, [withError]);

  const deleteProject = useCallback((id) => {
    setItems(prev => prev.filter(p => p.id !== id));
    withError(() => deleteProjectFromDb(id));
  }, [withError]);

  const setStatus = useCallback((id, status) => {
    setItems(prev => prev.map(p => p.id === id ? { ...p, status } : p));
    withError(() => updateProjectInDb(id, { status }));
  }, [withError]);

  return { items, loading, saveError, addProject, updateProject, deleteProject, setStatus };
}
