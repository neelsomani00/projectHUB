import { useMemo, useState } from 'react';
import { useProjects } from './hooks/useProjects';
import { useAuth } from './hooks/useAuth';
import { STATUS_LABEL } from './lib/statuses';

import HudCorners from './components/HudCorners';
import Header from './components/Header';
import Toolbar from './components/Toolbar';
import EmptyState from './components/EmptyState';
import CardsView from './components/CardsView';
import KanbanView from './components/KanbanView';
import TableView from './components/TableView';
import TimelineView from './components/TimelineView';
import EntryPanel from './components/EntryPanel';
import PasswordModal from './components/PasswordModal';
import Signature from './components/Signature';
import DebugPanel from './components/DebugPanel';

export default function App() {
  const { items, loading, saveError, addProject, updateProject, deleteProject, setStatus } = useProjects();
  const auth = useAuth();

  const [view, setView] = useState('cards');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sort, setSort] = useState({ key: 'num', dir: 1 });
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = items.filter((p) => {
      if (view !== 'kanban' && filterStatus !== 'all' && p.status !== filterStatus) return false;
      if (q && !(p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q))) return false;
      return true;
    });
    list.sort((a, b) => {
      let av, bv;
      switch (sort.key) {
        case 'name':   av = a.name.toLowerCase();      bv = b.name.toLowerCase();      break;
        case 'date':   av = a.date || '';              bv = b.date || '';              break;
        case 'status': av = STATUS_LABEL[a.status]||''; bv = STATUS_LABEL[b.status]||''; break;
        default:       av = a.seq;                     bv = b.seq;
      }
      if (av < bv) return -1 * sort.dir;
      if (av > bv) return  1 * sort.dir;
      return 0;
    });
    return list;
  }, [items, view, search, filterStatus, sort]);

  const stats = useMemo(() => {
    const counts = { planning:0, progress:0, hold:0, done:0, archived:0 };
    items.forEach(p => { if (counts[p.status] !== undefined) counts[p.status]++; });
    return { total: items.length, ...counts };
  }, [items]);

  function openNewPanel()  { auth.requireAuth(() => { setEditingId(null); setPanelOpen(true); }); }
  function openEditPanel(id) { auth.requireAuth(() => { setEditingId(id);   setPanelOpen(true); }); }

  function handleDelete(id) {
    auth.requireAuth(() => {
      const p = items.find(x => x.id === id);
      if (!p || !window.confirm(`Delete "${p.name}"? This can't be undone.`)) return;
      deleteProject(id);
    });
  }

  function handleSetStatus(id, status) { auth.requireAuth(() => setStatus(id, status)); }

  function handleSavePanel(data) {
    if (editingId) updateProject(editingId, data);
    else           addProject(data);
    setPanelOpen(false);
    setEditingId(null);
  }

  const editingProject = editingId ? items.find(p => p.id === editingId) : null;

  return (
    <div className="relative min-h-screen">
      <HudCorners />

      <div className="mx-auto max-w-[1320px] px-[22px] pb-[100px] pt-[26px]">
        <Header stats={stats} />

        {/* ── Save error banner ─────────────────────────────────── */}
        {saveError && (
          <div className="mb-4 flex items-start gap-3 rounded-[9px] border border-danger/40 bg-danger/10 px-4 py-3 text-[12px] text-danger">
            <span className="mt-px shrink-0">⚠</span>
            <div>
              <b>Save failed</b> — changes are only saved locally in this browser.
              <br />
              <span className="text-[11px] opacity-80">{saveError}</span>
              <br />
              <span className="text-[11px] opacity-60">
                Open your site with <code className="text-danger">?debug=1</code> in the URL to diagnose.
              </span>
            </div>
          </div>
        )}

        <Toolbar
          view={view} setView={setView}
          search={search} setSearch={setSearch}
          filterStatus={filterStatus} setFilterStatus={setFilterStatus}
          unlocked={auth.unlocked} onToggleLock={auth.toggleLock}
          onNewEntry={openNewPanel}
        />

        {/* ── Loading state ─────────────────────────────────────── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24 text-ink-faint">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-cyan" />
            <p className="text-[12px]">Loading projects from GitHub…</p>
          </div>
        ) : (
          <>
            {items.length === 0 && !loading && <EmptyState />}

            {view === 'cards' && (
              <CardsView items={filtered} onOpenEdit={openEditPanel} onDelete={handleDelete} />
            )}
            {view === 'kanban' && (
              <KanbanView
                items={items} search={search}
                unlocked={auth.unlocked}
                onOpenEdit={openEditPanel}
                onSetStatus={handleSetStatus}
                onRequireAuth={() => auth.requireAuth(() => {})}
              />
            )}
            {view === 'table' && (
              <TableView
                items={filtered} unlocked={auth.unlocked}
                sort={sort} setSort={setSort}
                onFieldChange={(id, key, val) => auth.requireAuth(() => updateProject(id, { [key]: val }))}
                onAddRow={() => auth.requireAuth(() => addProject({
                  name: 'Untitled project', desc: '', link: '',
                  date: new Date().toISOString().slice(0, 10), status: 'planning',
                }))}
                onDelete={handleDelete}
                onRequireAuth={() => auth.requireAuth(() => {})}
              />
            )}
            {view === 'timeline' && (
              <TimelineView items={filtered} onOpenEdit={openEditPanel} />
            )}
          </>
        )}

        <footer className="mt-11 flex flex-wrap justify-between gap-2.5 border-t border-border-soft pt-[18px] text-[10.5px] text-ink-faint">
          <span>Synced to GitHub Gist — works on every device.</span>
          <span>{filtered.length} shown / {items.length} total</span>
        </footer>
      </div>

      <Signature />
      <DebugPanel />

      <EntryPanel
        open={panelOpen}
        editingProject={editingProject}
        onClose={() => { setPanelOpen(false); setEditingId(null); }}
        onSave={handleSavePanel}
      />

      <PasswordModal
        open={auth.modalOpen} error={auth.error}
        onClose={auth.closeModal} onSubmit={auth.submit}
      />
    </div>
  );
}
