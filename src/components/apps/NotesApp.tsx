import React, { useState } from 'react';
import { ArrowLeft, Plus, Search, Trash2 } from 'lucide-react';
import { NoteItem } from '../../types/portfolio';

interface NotesAppProps {
  layout: 'compact' | 'expanded';
  notes: NoteItem[];
  onChangeNotes: (next: NoteItem[]) => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({
  layout,
  notes,
  onChangeNotes,
}) => {
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [compactEditing, setCompactEditing] = useState(false);

  const filteredNotes = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  const activeNote = notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;
  const isExpanded = layout === 'expanded';

  const handleCreateNote = () => {
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      folder: 'Quick Notes',
      updatedAt: 'Just now',
      content: '',
    };
    onChangeNotes([newNote, ...notes]);
    setSelectedId(newNote.id);
    if (!isExpanded) setCompactEditing(true);
  };

  const handleUpdateNote = (id: string, patch: Partial<NoteItem>) => {
    onChangeNotes(
      notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: 'Edited just now' } : n
      )
    );
  };

  const handleDeleteNote = (id: string) => {
    const remaining = notes.filter((n) => n.id !== id);
    onChangeNotes(remaining);
    setSelectedId(remaining[0]?.id ?? '');
    setCompactEditing(false);
  };

  const editorPane = activeNote ? (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/10">
        {!isExpanded ? (
          <button
            type="button"
            onClick={() => setCompactEditing(false)}
            className="flex items-center gap-1 text-[12px] font-medium text-amber-600 dark:text-amber-400"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Notes</span>
          </button>
        ) : (
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {activeNote.folder} · {activeNote.updatedAt}
          </span>
        )}
        <button
          type="button"
          onClick={() => handleDeleteNote(activeNote.id)}
          aria-label="Delete note"
          className="p-1 rounded-md text-slate-400 hover:text-rose-500 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <input
        type="text"
        value={activeNote.title}
        onChange={(e) => handleUpdateNote(activeNote.id, { title: e.target.value })}
        placeholder="Note title"
        className="mt-3 bg-transparent text-[16px] font-semibold text-slate-900 dark:text-white focus:outline-none"
      />
      <textarea
        value={activeNote.content}
        onChange={(e) => handleUpdateNote(activeNote.id, { content: e.target.value })}
        placeholder="Start writing..."
        className="mt-2 flex-1 w-full resize-none bg-transparent text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 focus:outline-none"
      />
    </div>
  ) : (
    <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 text-[12.5px]">
      <p>No note selected.</p>
      <button
        type="button"
        onClick={handleCreateNote}
        className="mt-2 text-amber-600 dark:text-amber-400 font-medium hover:underline"
      >
        Create a new note
      </button>
    </div>
  );

  const listPane = (
    <div className="h-full flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.06]">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes"
            className="w-full bg-transparent text-[12px] text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={handleCreateNote}
          aria-label="New note"
          className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto ios-scroll space-y-1.5 pr-0.5">
        {filteredNotes.map((note) => {
          const active = note.id === activeNote?.id;
          return (
            <button
              key={note.id}
              type="button"
              onClick={() => {
                setSelectedId(note.id);
                if (!isExpanded) setCompactEditing(true);
              }}
              className={`w-full text-left p-3 rounded-2xl border transition-colors ${
                active && isExpanded
                  ? 'border-amber-500/60 bg-amber-500/10'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.06]'
              }`}
            >
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                {note.title || 'Untitled Note'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {note.updatedAt} · {note.folder}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  if (isExpanded) {
    return (
      <div className="p-4 h-full grid grid-cols-12 gap-4">
        <div className="col-span-5 min-h-0">{listPane}</div>
        <div className="col-span-7 min-h-0 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-4">
          {editorPane}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 h-full">
      {compactEditing ? editorPane : listPane}
    </div>
  );
};
