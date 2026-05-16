import { create } from "zustand";
import toast from "react-hot-toast";
import axiosInstance from "@/lib/axios";

const toUiNote = (note) => ({
  ...note,
  id: note._id || note.id,
  comments: note.comments ?? 0,
  views: note.views ?? 0,
  assignees: note.assignees ?? ["A"],
  extra: note.extra ?? 0,
});

const messageFromError = (error, fallback) => {
  return error?.response?.data?.message || error?.message || fallback;
};

const useNotesStore = create((set, get) => ({
  notes: [],
  isFetching: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,

  fetchNotes: async () => {
    set({ isFetching: true, error: null });
    try {
      const response = await axiosInstance.get("/notes");
      const notes = Array.isArray(response.data?.notes)
        ? response.data.notes.map(toUiNote)
        : [];
      set({ notes, error: null });
      return { ok: true, notes };
    } catch (error) {
      const message = messageFromError(error, "Failed to fetch notes");
      set({ error: message });
      toast.error(message);
      return { ok: false, message };
    } finally {
      set({ isFetching: false });
    }
  },

  createNote: async (payload) => {
    set({ isCreating: true, error: null });
    try {
      const response = await axiosInstance.post("/notes", payload);
      const created = toUiNote(response.data?.note);
      set((state) => ({ notes: [created, ...state.notes], error: null }));
      toast.success("Note created");
      return { ok: true, note: created };
    } catch (error) {
      const message = messageFromError(error, "Failed to create note");
      set({ error: message });
      toast.error(message);
      return { ok: false, message };
    } finally {
      set({ isCreating: false });
    }
  },

  updateNote: async (noteId, payload) => {
    set({ isUpdating: true, error: null });
    try {
      const response = await axiosInstance.put(`/notes/${noteId}`, payload);
      const updated = toUiNote(response.data?.note);
      set((state) => ({
        notes: state.notes.map((note) =>
          note.id === noteId || note._id === noteId ? { ...note, ...updated } : note
        ),
        error: null,
      }));
      return { ok: true, note: updated };
    } catch (error) {
      const message = messageFromError(error, "Failed to update note");
      set({ error: message });
      toast.error(message);
      return { ok: false, message };
    } finally {
      set({ isUpdating: false });
    }
  },

  deleteNote: async (noteId) => {
    set({ isDeleting: true, error: null });
    try {
      await axiosInstance.delete(`/notes/${noteId}`);
      set((state) => ({
        notes: state.notes.filter((note) => note.id !== noteId && note._id !== noteId),
        error: null,
      }));
      toast.success("Note deleted");
      return { ok: true };
    } catch (error) {
      const message = messageFromError(error, "Failed to delete note");
      set({ error: message });
      toast.error(message);
      return { ok: false, message };
    } finally {
      set({ isDeleting: false });
    }
  },

  moveNote: async (noteId, column) => {
    const current = get().notes;
    const target = current.find((note) => note.id === noteId || note._id === noteId);
    if (!target || target.column === column) {
      return { ok: true };
    }

    set((state) => ({
      notes: state.notes.map((note) =>
        note.id === noteId || note._id === noteId
          ? { ...note, column, progress: column === "completed" ? 100 : note.progress }
          : note
      ),
    }));

    try {
      await axiosInstance.put(`/notes/${noteId}`, {
        column,
        progress: column === "completed" ? 100 : target.progress,
      });
      return { ok: true };
    } catch (error) {
      set({ notes: current });
      const message = messageFromError(error, "Failed to move note");
      set({ error: message });
      toast.error(message);
      return { ok: false, message };
    }
  },
}));

export default useNotesStore;
