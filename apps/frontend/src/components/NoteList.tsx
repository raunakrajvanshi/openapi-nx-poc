import React, { useEffect, useState } from 'react';
import { fetchNotes, addNote, editNote, removeNote } from '../services/noteService';
import type { NotesServiceTypes } from '@org/openapi-client';

type Note = NotesServiceTypes.Note;

interface Props {
  onLogout: () => void;
  userName: string;
}

type FilterMode = 'all' | 'pinned';

export default function NoteList({ onLogout, userName }: Props) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filter, setFilter] = useState<FilterMode>('all');
  const [tagFilter, setTagFilter] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Create form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [tagsInput, setTagsInput] = useState('');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editIsPinned, setEditIsPinned] = useState(false);
  const [editTagsInput, setEditTagsInput] = useState('');

  useEffect(() => {
    load();
  }, [filter, tagFilter]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const filters = {
        pinned: filter === 'pinned' ? true : undefined,
        tag: tagFilter || undefined,
      };
      setNotes(await fetchNotes(filters));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
    try {
      const note = await addNote(title, content, isPinned, tags);
      setNotes((prev) => [note, ...prev]);
      setTitle('');
      setContent('');
      setIsPinned(false);
      setTagsInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note');
    }
  }

  async function handleSaveEdit(id: string) {
    const tags = editTagsInput.split(',').map((t) => t.trim()).filter(Boolean);
    try {
      const updated = await editNote(id, editTitle, editContent, editIsPinned, tags);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update note');
    }
  }

  async function handlePin(note: Note) {
    const tags = note.tags;
    try {
      const updated = await editNote(note.id, note.title, note.content, !note.isPinned, tags);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pin note');
    }
  }

  async function handleDelete(id: string) {
    try {
      await removeNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
    }
  }

  function startEdit(note: Note) {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditIsPinned(note.isPinned);
    setEditTagsInput(note.tags.join(', '));
  }

  return (
    <div style={styles.page}>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div style={styles.header}>
        <div>
          <div style={styles.headerTitle}>Notes</div>
          <div style={styles.headerSub}>Hello, {userName}</div>
        </div>
        <button style={styles.logoutBtn} onClick={onLogout}>Logout</button>
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {/* ── Create form ─────────────────────────────────────────────────── */}
      <div style={styles.card}>
        <div style={styles.cardLabel}>New note</div>
        <form onSubmit={handleCreate} style={styles.createForm}>
          <input
            style={styles.input}
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            style={{ ...styles.input, height: 72, resize: 'vertical' }}
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div style={styles.createRow}>
            <input
              style={{ ...styles.input, flex: 1 }}
              placeholder="Tags (comma separated)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
            <label style={styles.pinLabel}>
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
              />
              <span>Pin</span>
            </label>
            <button style={styles.btnPrimary} type="submit">Add Note</button>
          </div>
        </form>
      </div>

      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <div style={styles.filterRow}>
        <div style={styles.filterTabs}>
          {(['all', 'pinned'] as FilterMode[]).map((f) => (
            <button
              key={f}
              style={{ ...styles.filterTab, ...(filter === f ? styles.filterTabActive : {}) }}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : '📌 Pinned'}
            </button>
          ))}
        </div>
        <input
          style={{ ...styles.input, width: 180 }}
          placeholder="Filter by tag"
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
        />
      </div>

      {/* ── Notes list ──────────────────────────────────────────────────── */}
      {loading ? (
        <div style={styles.emptyState}>Loading...</div>
      ) : notes.length === 0 ? (
        <div style={styles.emptyState}>No notes yet. Add one above.</div>
      ) : (
        <div style={styles.grid}>
          {notes.map((note) => (
            <div key={note.id} style={{ ...styles.noteCard, ...(note.isPinned ? styles.noteCardPinned : {}) }}>
              {editingId === note.id ? (
                /* ── Edit mode ── */
                <div style={styles.editForm}>
                  <input
                    style={styles.input}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Title"
                  />
                  <textarea
                    style={{ ...styles.input, height: 64, resize: 'vertical' }}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    placeholder="Content"
                  />
                  <input
                    style={styles.input}
                    value={editTagsInput}
                    onChange={(e) => setEditTagsInput(e.target.value)}
                    placeholder="Tags (comma separated)"
                  />
                  <label style={styles.pinLabel}>
                    <input
                      type="checkbox"
                      checked={editIsPinned}
                      onChange={(e) => setEditIsPinned(e.target.checked)}
                    />
                    <span>Pinned</span>
                  </label>
                  <div style={styles.actionRow}>
                    <button style={styles.btnPrimary} onClick={() => handleSaveEdit(note.id)}>Save</button>
                    <button style={styles.btnGray} onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                /* ── View mode ── */
                <>
                  <div style={styles.noteHeader}>
                    <strong style={styles.noteTitle}>{note.title}</strong>
                    <button
                      style={{ ...styles.iconBtn, color: note.isPinned ? '#f59e0b' : '#9ca3af' }}
                      title={note.isPinned ? 'Unpin' : 'Pin'}
                      onClick={() => handlePin(note)}
                    >
                      📌
                    </button>
                  </div>

                  {note.content && (
                    <p style={styles.noteContent}>{note.content}</p>
                  )}

                  {note.tags.length > 0 && (
                    <div style={styles.tagRow}>
                      {note.tags.map((tag) => (
                        <span key={tag} style={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  )}

                  <div style={styles.noteMeta}>
                    {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>

                  <div style={styles.actionRow}>
                    <button style={styles.btnAmber} onClick={() => startEdit(note)}>Edit</button>
                    <button style={styles.btnRed} onClick={() => handleDelete(note.id)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page:           { maxWidth: 900, margin: '0 auto', padding: '32px 16px' },
  header:         { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  headerTitle:    { fontSize: 26, fontWeight: 700, color: '#0f172a' },
  headerSub:      { fontSize: 13, color: '#64748b', marginTop: 2 },
  errorBanner:    { background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 13 },
  card:           { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '20px 20px 16px', marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  cardLabel:      { fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: '#94a3b8', marginBottom: 12 },
  createForm:     { display: 'flex', flexDirection: 'column' as const, gap: 8 },
  createRow:      { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' as const },
  input:          { padding: '8px 12px', fontSize: 14, border: '1px solid #e2e8f0', borderRadius: 8, outline: 'none', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box' as const },
  pinLabel:       { display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#374151', whiteSpace: 'nowrap' as const, cursor: 'pointer' },
  filterRow:      { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap' as const, gap: 8 },
  filterTabs:     { display: 'flex', gap: 4 },
  filterTab:      { padding: '6px 14px', borderRadius: 20, border: '1px solid #e2e8f0', background: '#fff', fontSize: 13, cursor: 'pointer', color: '#64748b' },
  filterTabActive:{ background: '#2563eb', color: '#fff', borderColor: '#2563eb' },
  emptyState:     { textAlign: 'center' as const, color: '#94a3b8', padding: '48px 0', fontSize: 14 },
  grid:           { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 },
  noteCard:       { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' as const, gap: 8 },
  noteCardPinned: { borderColor: '#fde68a', background: '#fffbeb' },
  noteHeader:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 4 },
  noteTitle:      { fontSize: 15, fontWeight: 600, color: '#0f172a', lineHeight: 1.3 },
  noteContent:    { fontSize: 13, color: '#475569', lineHeight: 1.5, margin: 0, flexGrow: 1 },
  tagRow:         { display: 'flex', flexWrap: 'wrap' as const, gap: 4 },
  tag:            { background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: 100, padding: '2px 8px', fontSize: 11, fontWeight: 500 },
  noteMeta:       { fontSize: 11, color: '#94a3b8' },
  actionRow:      { display: 'flex', gap: 6, marginTop: 4 },
  editForm:       { display: 'flex', flexDirection: 'column' as const, gap: 8 },
  iconBtn:        { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: 2, lineHeight: 1 },
  btnPrimary:     { padding: '6px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 500 },
  btnAmber:       { padding: '5px 12px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12 },
  btnRed:         { padding: '5px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12 },
  btnGray:        { padding: '6px 14px', background: '#6b7280', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13 },
  logoutBtn:      { padding: '6px 14px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13 },
};
