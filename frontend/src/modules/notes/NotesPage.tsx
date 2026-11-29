
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  StickyNote,
  Pencil,
  Trash2,
  X,
  Save,
  Clock3,
} from "lucide-react";
import "./NotesPage.css";

type Note = {
  id: number;
  title: string;
  content: string;
  tag: string;
  updatedAt: string;
};

const STORAGE_KEY = "lifeos.notes";

const starterNotes: Note[] = [
  {
    id: 1,
    title: "Welcome to LifeOS",
    content:
      "Your personal space for ideas, plans and knowledge. Create your first note and start organizing your thoughts.",
    tag: "Personal",
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Project ideas",
    content:
      "Think about useful features for LifeOS:\n\n- AI assistant\n- Smart task management\n- Automation\n- Knowledge base",
    tag: "Ideas",
    updatedAt: new Date().toISOString(),
  },
];

function NotesPage() {
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Note[]) : starterNotes;
    } catch {
      return starterNotes;
    }
  });

  const [search, setSearch] = useState("");
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("Personal");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const query = search.toLowerCase();

    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tag.toLowerCase().includes(query)
    );
  }, [notes, search]);

  function openCreate() {
    setTitle("");
    setContent("");
    setTag("Personal");
    setEditingNote(null);
    setIsCreating(true);
  }

  function openEdit(note: Note) {
    setTitle(note.title);
    setContent(note.content);
    setTag(note.tag);
    setEditingNote(note);
    setIsCreating(true);
  }

  function closeEditor() {
    setIsCreating(false);
    setEditingNote(null);
  }

  function saveNote() {
    if (!title.trim()) {
      alert("Please enter a title for your note.");
      return;
    }

    if (editingNote) {
      setNotes((current) =>
        current.map((note) =>
          note.id === editingNote.id
            ? {
                ...note,
                title: title.trim(),
                content,
                tag,
                updatedAt: new Date().toISOString(),
              }
            : note
        )
      );
    } else {
      const newNote: Note = {
        id: Date.now(),
        title: title.trim(),
        content,
        tag,
        updatedAt: new Date().toISOString(),
      };

      setNotes((current) => [newNote, ...current]);
    }

    closeEditor();
  }

  function deleteNote(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    setNotes((current) => current.filter((note) => note.id !== id));
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <section className="notes-page">
      <div className="notes-toolbar">
        <div>
          <h2>Your personal knowledge base</h2>
          <p>Capture ideas, save thoughts and keep everything organized.</p>
        </div>

        <button className="notes-create-button" onClick={openCreate}>
          <Plus size={18} />
          New note
        </button>
      </div>

      <div className="notes-search">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your notes..."
        />
        <span>{filteredNotes.length} notes</span>
      </div>

      {filteredNotes.length > 0 ? (
        <div className="notes-grid">
          {filteredNotes.map((note) => (
            <article className="note-card" key={note.id}>
              <div className="note-card-top">
                <span className="note-tag">{note.tag}</span>

                <div className="note-actions">
                  <button
                    onClick={() => openEdit(note)}
                    aria-label="Edit note"
                    title="Edit note"
                  >
                    <Pencil size={15} />
                  </button>

                  <button
                    onClick={() => deleteNote(note.id)}
                    aria-label="Delete note"
                    title="Delete note"
                    className="note-delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <h3>{note.title}</h3>

              <p className="note-preview">
                {note.content || "No content yet."}
              </p>

              <div className="note-date">
                <Clock3 size={13} />
                Updated {formatDate(note.updatedAt)}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="notes-empty-state">
          <div className="notes-empty-icon">
            <StickyNote size={28} />
          </div>
          <h3>No notes found</h3>
          <p>Try another search or create a new note.</p>
          <button className="notes-create-button" onClick={openCreate}>
            <Plus size={17} /> Create your first note
          </button>
        </div>
      )}

      {isCreating && (
        <div className="note-modal-overlay" onClick={closeEditor}>
          <div
            className="note-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="note-modal-header">
              <div>
                <h2>{editingNote ? "Edit note" : "Create a note"}</h2>
                <p>Write down what's on your mind.</p>
              </div>

              <button onClick={closeEditor} aria-label="Close editor">
                <X size={20} />
              </button>
            </div>

            <label className="note-field">
              <span>Title</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Give your note a title..."
                autoFocus
              />
            </label>

            <label className="note-field">
              <span>Category</span>
              <select
                value={tag}
                onChange={(event) => setTag(event.target.value)}
              >
                <option>Personal</option>
                <option>Ideas</option>
                <option>Study</option>
                <option>Work</option>
                <option>Important</option>
              </select>
            </label>

            <label className="note-field">
              <span>Content</span>
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Start writing..."
                rows={8}
              />
            </label>

            <div className="note-modal-footer">
              <button className="note-cancel-button" onClick={closeEditor}>
                Cancel
              </button>

              <button className="notes-create-button" onClick={saveNote}>
                <Save size={16} />
                Save note
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default NotesPage;
