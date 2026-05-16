import Note from "../models/note.model.js";
import { redis } from "../config/redis.config.js";

const NOTES_CACHE_TTL_SECONDS = 60 * 5;

const userNotesKey = (userId) => `notes:user:${String(userId)}:list`;
const noteByIdKey = (userId, noteId) =>
    `notes:user:${String(userId)}:note:${String(noteId)}`;

const getCachedJson = async (key) => {
    try {
        const cached = await redis.get(key);
        return cached ? JSON.parse(cached) : null;
    } catch {
        return null;
    }
};

const setCachedJson = async (key, data) => {
    try {
        await redis.set(key, JSON.stringify(data), "EX", NOTES_CACHE_TTL_SECONDS);
    } catch {
        // Intentionally ignore Redis failures so DB flow still works.
    }
};

const deleteCacheKey = async (key) => {
    try {
        await redis.del(key);
    } catch {
        // Intentionally ignore Redis failures so DB flow still works.
    }
};

const refreshUserNotesCache = async (userId) => {
    const notes = await Note.find({ userId }).sort({ createdAt: -1 });
    await setCachedJson(userNotesKey(userId), notes);
    return notes;
};

export const createNoteService = async (userId, data) => {
    const note = await Note.create({ userId, ...data });

    await refreshUserNotesCache(userId);
    await setCachedJson(noteByIdKey(userId, note._id), note);

    return note;
};

export const getNotesService = async (userId) => {
    const listKey = userNotesKey(userId);
    const cachedNotes = await getCachedJson(listKey);

    if (cachedNotes) {
        return cachedNotes;
    }

    const notes = await Note.find({ userId }).sort({ createdAt: -1 });
    await setCachedJson(listKey, notes);

    return notes;
};

export const getNoteByIdService = async (noteId, userId) => {
    const singleKey = noteByIdKey(userId, noteId);
    const cachedNote = await getCachedJson(singleKey);

    if (cachedNote) {
        return cachedNote;
    }

    const note = await Note.findOne({ _id: noteId, userId });

    if (!note) {
        const err = new Error("Note not found");
        err.status = 404;
        throw err;
    }

    await setCachedJson(singleKey, note);

    return note;
};

export const updateNoteService = async (noteId, userId, data) => {
    const note = await Note.findOneAndUpdate(
        { _id: noteId, userId },
        { $set: data },
        { new: true, runValidators: true }
    );

    if (!note) {
        const err = new Error("Note not found");
        err.status = 404;
        throw err;
    }

    await deleteCacheKey(noteByIdKey(userId, noteId));
    await deleteCacheKey(userNotesKey(userId));
    await setCachedJson(noteByIdKey(userId, noteId), note);
    await refreshUserNotesCache(userId);

    return note;
};

export const deleteNoteService = async (noteId, userId) => {
    const note = await Note.findOneAndDelete({ _id: noteId, userId });

    if (!note) {
        const err = new Error("Note not found");
        err.status = 404;
        throw err;
    }

    await deleteCacheKey(noteByIdKey(userId, noteId));
    await deleteCacheKey(userNotesKey(userId));
    await refreshUserNotesCache(userId);

    return note;
};