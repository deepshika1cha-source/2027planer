import React, { useMemo, useRef, useState } from 'react';
import { AlignLeft, CheckSquare, Clock, List, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { NOTE_CATEGORIES } from './dailyContent.js';

export function NotesWorkspace({ notes, onCreate, onUpdate, onDelete, today }) {
  const [activeId, setActiveId] = useState(notes[0]?.id ?? null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [ruled, setRuled] = useState(true);
  const bodyRef = useRef(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter((n) => category === 'All' || (n.category || 'Personal') === category)
      .filter((n) => !q || (n.title || '').toLowerCase().includes(q) || (n.body || '').toLowerCase().includes(q))
      .sort((a, b) => {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        return (b.updatedAt || b.date || '').localeCompare(a.updatedAt || a.date || '');
      });
  }, [notes, search, category]);

  const active = notes.find((n) => n.id === activeId) || visible[0] || null;
  const wordCount = active?.body?.trim() ? active.body.trim().split(/\s+/).length : 0;

  const handleNew = () => {
    const created = onCreate(category === 'All' ? 'Personal' : category);
    if (created) setActiveId(created.id);
    setTimeout(() => bodyRef.current?.focus(), 40);
  };

  const insertSnippet = (snippet) => {
    if (!active) return;
    const el = bodyRef.current;
    const current = active.body || '';
    if (!el) {
      onUpdate(active.id, { body: `${current}${current ? '\n' : ''}${snippet}` });
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const next = `${current.slice(0, start)}${snippet}${current.slice(end)}`;
    onUpdate(active.id, { body: next });
    setTimeout(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    }, 0);
  };

  const pinnedList = visible.filter((n) => n.pinned);
  const regularList = visible.filter((n) => !n.pinned);

  const renderItem = (n) => {
    const excerpt = (n.body || '').replace(/\s+/g, ' ').trim();
    const isSelected = active?.id === n.id;
    return (
      <button
        type="button"
        key={n.id}
        className={`note-list-item ${isSelected ? 'is-active' : ''}`}
        onClick={() => setActiveId(n.id)}
      >
        <div className="note-item-top">
          <b>{n.title?.trim() || 'Untitled note'}</b>
          {n.pinned && <Pin size={12} className="note-pin-mark" aria-label="Pinned" />}
        </div>
        <p className="note-item-excerpt">{excerpt || 'No additional text'}</p>
        <div className="note-item-meta">
          <span className="tabular">{n.date || today}</span>
          <span>·</span>
          <span>{n.category || 'Personal'}</span>
        </div>
      </button>
    );
  };

  return (
    <div className="notes-shell">
      <aside className="notes-list-pane" aria-label="Notes list">
        <div className="notes-list-top">
          <div className="notes-search">
            <Search size={14} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes…"
              aria-label="Search notes"
            />
          </div>
          <button type="button" className="icon-btn" onClick={handleNew} title="New note" aria-label="Create new note">
            <Plus size={17} />
          </button>
        </div>

        <div className="notes-cat-row" role="tablist" aria-label="Filter notes by folder">
          {NOTE_CATEGORIES.map((cat) => (
            <button
              type="button"
              role="tab"
              aria-selected={category === cat}
              key={cat}
              className={`notes-cat-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="notes-scroll">
          {pinnedList.length > 0 && (
            <div className="notes-group">
              <div className="notes-group-label">Pinned</div>
              {pinnedList.map(renderItem)}
            </div>
          )}
          <div className="notes-group">
            {pinnedList.length > 0 && <div className="notes-group-label">Notes</div>}
            {regularList.map(renderItem)}
          </div>
          {!visible.length && (
            <div className="notes-list-empty">
              <p>No matching notes.</p>
              <button type="button" className="secondary" onClick={handleNew}>
                <Plus size={14} /> New note
              </button>
            </div>
          )}
        </div>
      </aside>

      <section className={`notes-editor-pane ${ruled ? 'paper-ruled' : ''}`} aria-label="Note editor">
        {active ? (
          <>
            <div className="notes-editor-toolbar">
              <div className="notes-toolbar-left">
                <select
                  value={active.category || 'Personal'}
                  onChange={(e) => onUpdate(active.id, { category: e.target.value })}
                  aria-label="Note folder"
                  className="notes-folder-select"
                >
                  {NOTE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <span className="notes-saved-text tabular">
                  {active.date || today} · {wordCount} {wordCount === 1 ? 'word' : 'words'} · Saved
                </span>
              </div>

              <div className="notes-toolbar-actions">
                <button
                  type="button"
                  className={`subtle-icon ${ruled ? 'is-toggled' : ''}`}
                  onClick={() => setRuled((r) => !r)}
                  title={ruled ? 'Switch to blank paper' : 'Switch to ruled lines'}
                  aria-label="Toggle ruled paper"
                >
                  <AlignLeft size={15} />
                </button>
                <button
                  type="button"
                  className={`subtle-icon ${active.pinned ? 'is-toggled' : ''}`}
                  onClick={() => onUpdate(active.id, { pinned: !active.pinned })}
                  title={active.pinned ? 'Unpin note' : 'Pin note'}
                  aria-label="Toggle pin note"
                >
                  <Pin size={15} />
                </button>
                <button
                  type="button"
                  className="subtle-icon"
                  onClick={() => {
                    const remaining = notes.filter((x) => x.id !== active.id);
                    onDelete(active.id);
                    setActiveId(remaining[0]?.id ?? null);
                  }}
                  title="Delete note"
                  aria-label="Delete note"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="notes-format-bar">
              <button type="button" className="format-btn" onClick={() => insertSnippet('\n• ')} title="Insert bullet">
                <List size={13} /> Bullet
              </button>
              <button type="button" className="format-btn" onClick={() => insertSnippet('\n☐ ')} title="Insert checklist item">
                <CheckSquare size={13} /> Checklist
              </button>
              <button
                type="button"
                className="format-btn"
                onClick={() => insertSnippet(`\n— ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} —\n`)}
                title="Insert timestamp"
              >
                <Clock size={13} /> Timestamp
              </button>
              <button type="button" className="format-btn" onClick={() => insertSnippet('\n────────────────\n')} title="Insert divider">
                Divider
              </button>
            </div>

            <input
              className="notes-title-input"
              value={active.title || ''}
              onChange={(e) => onUpdate(active.id, { title: e.target.value })}
              placeholder="Note title…"
              aria-label="Note title"
            />

            <textarea
              ref={bodyRef}
              className="notes-body-textarea"
              value={active.body || ''}
              onChange={(e) => onUpdate(active.id, { body: e.target.value })}
              placeholder="Begin writing… ideas, lecture summaries, reflections, lists, or anything on your mind."
              aria-label="Note content"
            />
          </>
        ) : (
          <div className="notes-editor-empty">
            <h3>Your notebook is open</h3>
            <p className="muted">Select a note on the left or start a fresh page.</p>
            <button type="button" className="primary" onClick={handleNew}>
              <Plus size={15} /> Create your first note
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
