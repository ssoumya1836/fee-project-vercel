import React, { useState, useEffect } from 'react';
import { getNotes, saveNote, deleteNote } from '../../services/supabaseApi';
import { useAuth } from '../../context/AuthContext';

function NoteForm({ onAddNote }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || saving) return;
    setSaving(true);
    try {
      await onAddNote({ title: title.trim(), content: content.trim(), category });
      setTitle('');
      setContent('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Note title (e.g. Band Lineup order, Team meet point)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
        />

        <select
          className="form-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ width: 140 }}
        >
          <option value="General">General</option>
          <option value="Music">Music</option>
          <option value="Tech">Tech</option>
          <option value="Logistics">Logistics</option>
        </select>
      </div>

      <textarea
        className="form-textarea"
        placeholder="Write your event notes, contacts, or setlist reminders..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
      />

      <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={saving}>
        {saving ? 'Saving…' : 'Save Note'}
      </button>
    </form>
  );
}

function NotesList({ notes, onDeleteNote, searchQuery, onSearchChange }) {
  const filtered = notes.filter(
    (n) =>
      (n.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.content || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <input
        type="search"
        className="form-input"
        placeholder="Filter notes by keyword..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        style={{ marginBottom: 14, fontSize: 13, padding: '8px 14px' }}
      />

      {filtered.length === 0 ? (
        <div style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
          No matching notes found.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
          {filtered.map((note) => (
            <div
              key={note.id}
              style={{
                background: 'var(--bg-2)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <span className="badge badge-accent" style={{ fontSize: 9 }}>
                  {note.category}
                </span>
                <button
                  onClick={() => onDeleteNote(note.id)}
                  style={{ color: 'var(--muted)', fontSize: 12, padding: 2 }}
                  title="Delete Note"
                >
                  ✕
                </button>
              </div>

              <h4 style={{ color: '#fff', fontSize: 15, marginBottom: 4 }}>{note.title}</h4>
              <p style={{ color: 'var(--muted)', fontSize: 12, lineHeight: 1.5, flex: 1 }}>{note.content}</p>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--muted-2)', marginTop: 10 }}>
                {note.date}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function EventNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    if (!user) {
      setNotes([]);
      return undefined;
    }

    getNotes()
      .then((data) => {
        if (active && Array.isArray(data)) setNotes(data);
      })
      .catch((err) => console.error('Failed to load notes:', err));

    return () => {
      active = false;
    };
  }, [user]);

  const handleAddNote = async (newNote) => {
    if (!user) return;
    const saved = await saveNote(newNote);
    setNotes((prev) => [saved, ...prev]);
  };

  const handleDeleteNote = async (noteId) => {
    if (!user) return;
    await deleteNote(noteId);
    setNotes((prev) => prev.filter((n) => String(n.id) !== String(noteId)));
  };

  return (
    <div
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: 28,
      }}
    >
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: '#fff', marginBottom: 4 }}>
          Personal Event Notes & Scratchpad
        </h3>
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>
          Saved memos, contact details, and reminders synced to your Supabase account.
        </p>
      </div>

      {/* Note Form Section */}
      <div
        style={{
          background: 'var(--card-2)',
          padding: 20,
          borderRadius: 10,
          marginBottom: 24,
          border: '1px solid var(--border)',
        }}
      >
        <h4
          style={{
            color: '#fff',
            fontSize: 13,
            marginBottom: 12,
            fontFamily: 'var(--font-mono)',
            textTransform: 'uppercase',
          }}
        >
          📝 Add Event Note
        </h4>
        <NoteForm onAddNote={handleAddNote} />
      </div>

      {/* Notes List Section */}
      <div>
        <h4
          style={{
            color: '#fff',
            fontSize: 13,
            marginBottom: 12,
            fontFamily: 'var(--font-mono)',
            textTransform: 'uppercase',
          }}
        >
          📋 Saved Notes ({notes.length})
        </h4>
        <NotesList
          notes={notes}
          onDeleteNote={handleDeleteNote}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      </div>
    </div>
  );
}